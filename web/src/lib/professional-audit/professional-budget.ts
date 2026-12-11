/**
 * Professional audit budget — lane `professional` on visibility ledger.
 * Fail-closed: no memory fallback when Supabase is the configured store.
 */

import { dayKey } from "@/lib/search-visibility/visibility-budget";
import { visibilitySharedProviderPendingCapMicros } from "@/lib/search-visibility/visibility-budget-config";
import {
  PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
  PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
  professionalAuditMockMode,
} from "./budget-config";
import {
  PROFESSIONAL_AUDIT_TOOL_ID,
  PROFESSIONAL_BUDGET_LANE,
  professionalBudgetStore,
  professionalDailyCapMicros,
  professionalMonthlyCapMicros,
  professionalPerRunCapMicros,
  professionalToolDailyCapMicros,
} from "./professional-budget-config";
import {
  professionalBudgetSnapshot as memorySnapshot,
  releaseProfessionalBudget as memoryRelease,
  reserveProfessionalBudget as memoryReserve,
  settleProfessionalBudget as memorySettle,
  type ProfessionalBudgetSnapshot,
  type ReserveResult,
} from "./professional-budget-mock";

export type { ProfessionalBudgetSnapshot, ReserveResult };

export type BudgetReserveFailureCode =
  | ReserveResult extends { ok: false; code: infer C } ? C : never
  | "budget_unavailable";

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

async function supabaseRpc(name: string, body: unknown): Promise<Response> {
  const config = supabaseConfig();
  if (!config) throw new Error("supabase_not_configured");
  return fetch(`${config.url}/rest/v1/rpc/${name}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
}

function monthKey(): string {
  return new Date().toISOString().slice(0, 7);
}

function estimateToMicros(usd: number): number {
  return Math.max(0, Math.round(usd * 1_000_000));
}

function useMemoryLedger(): boolean {
  return professionalAuditMockMode() || professionalBudgetStore() === "memory";
}

export function professionalBudgetSnapshot(): ProfessionalBudgetSnapshot {
  if (useMemoryLedger()) return memorySnapshot();
  return {
    dailyRemainingUsd: PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
    monthlyRemainingUsd: PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
    perRunCapUsd: PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
    reservedUsd: 0,
  };
}

export async function refreshProfessionalBudgetSnapshot(): Promise<ProfessionalBudgetSnapshot> {
  if (useMemoryLedger()) return memorySnapshot();
  if (!supabaseConfig()) return professionalBudgetSnapshot();
  try {
    const res = await supabaseRpc("professional_audit_budget_snapshot", {
      p_day: dayKey(),
      p_month: monthKey(),
      p_lane: PROFESSIONAL_BUDGET_LANE,
      p_daily_cap_micros: professionalDailyCapMicros(),
      p_monthly_cap_micros: professionalMonthlyCapMicros(),
    });
    if (!res.ok) return professionalBudgetSnapshot();
    const json = (await res.json()) as {
      daily_remaining_micros?: number;
      monthly_remaining_micros?: number;
    };
    return {
      dailyRemainingUsd: (json.daily_remaining_micros ?? 0) / 1_000_000,
      monthlyRemainingUsd: (json.monthly_remaining_micros ?? 0) / 1_000_000,
      perRunCapUsd: PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
      reservedUsd: 0,
    };
  } catch {
    return professionalBudgetSnapshot();
  }
}

export async function reserveProfessionalBudget(checkId: string, estimateUsd: number): Promise<ReserveResult> {
  if (useMemoryLedger()) return memoryReserve(checkId, estimateUsd);

  if (estimateUsd <= 0) {
    return { ok: true, reservedUsd: 0 };
  }

  if (professionalBudgetStore() !== "supabase" || !supabaseConfig()) {
    return { ok: false, code: "daily_cap" as const };
  }

  const micros = Math.max(estimateToMicros(estimateUsd), 1);
  const perRunCap = professionalPerRunCapMicros();
  if (micros > perRunCap) return { ok: false, code: "per_run_cap" };

  try {
    const res = await supabaseRpc("visibility_reserve_full_check", {
      p_day: dayKey(),
      p_run_id: checkId,
      p_reserve_micros: Math.min(micros, perRunCap),
      p_lane: PROFESSIONAL_BUDGET_LANE,
      p_prod_cap: professionalDailyCapMicros(),
      p_qa_cap: professionalDailyCapMicros(),
      p_pending_cap: visibilitySharedProviderPendingCapMicros(),
      p_tool_id: PROFESSIONAL_AUDIT_TOOL_ID,
      p_tool_cap: professionalToolDailyCapMicros(),
    });
    if (!res.ok) return { ok: false, code: "daily_cap" };
    const json = (await res.json()) as { ok?: boolean; reason?: string };
    if (!json.ok) {
      if (json.reason === "tool_budget_cap" || json.reason === "budget_cap") {
        return { ok: false, code: "daily_cap" };
      }
      return { ok: false, code: "per_run_cap" };
    }

    const monthRes = await supabaseRpc("professional_audit_assert_monthly_cap", {
      p_month: monthKey(),
      p_lane: PROFESSIONAL_BUDGET_LANE,
      p_add_micros: micros,
      p_monthly_cap_micros: professionalMonthlyCapMicros(),
    });
    if (!monthRes.ok) {
      await releaseProfessionalBudget(checkId);
      return { ok: false, code: "daily_cap" };
    }
    const monthJson = (await monthRes.json()) as { ok?: boolean };
    if (monthJson.ok === false) {
      await releaseProfessionalBudget(checkId);
      return { ok: false, code: "monthly_cap" };
    }

    return { ok: true, reservedUsd: estimateUsd };
  } catch {
    return { ok: false, code: "daily_cap" };
  }
}

/** Paid provider modules must call this before any outbound API. */
export async function assertProfessionalBudgetForPaidModule(
  checkId: string,
  estimatedUsd: number,
): Promise<{ ok: true } | { ok: false; code: "budget_unavailable" | "daily_cap" | "monthly_cap" | "per_run_cap" }> {
  if (professionalAuditMockMode()) return { ok: false, code: "budget_unavailable" };
  const r = await reserveProfessionalBudget(checkId, estimatedUsd);
  if (!r.ok) return { ok: false, code: r.code === "per_run_cap" ? "per_run_cap" : r.code };
  return { ok: true };
}

export async function settleProfessionalBudget(checkId: string, actualUsd: number): Promise<void> {
  if (useMemoryLedger()) {
    memorySettle(checkId, actualUsd);
    return;
  }
  const micros = estimateToMicros(actualUsd);
  try {
    await supabaseRpc("visibility_settle_full_check", {
      p_day: dayKey(),
      p_run_id: checkId,
      p_actual_micros: micros,
      p_lane: PROFESSIONAL_BUDGET_LANE,
    });
    await supabaseRpc("professional_audit_record_monthly_spend", {
      p_month: monthKey(),
      p_lane: PROFESSIONAL_BUDGET_LANE,
      p_micros: micros,
    });
  } catch {
    console.warn("[professional-budget] settle failed", checkId);
  }
}

export async function releaseProfessionalBudget(checkId: string): Promise<void> {
  if (useMemoryLedger()) {
    memoryRelease(checkId);
    return;
  }
  try {
    await supabaseRpc("visibility_settle_full_check", {
      p_day: dayKey(),
      p_run_id: checkId,
      p_actual_micros: 0,
      p_lane: PROFESSIONAL_BUDGET_LANE,
    });
  } catch {
    /* fail-closed: reservation may remain until manual settle */
  }
}