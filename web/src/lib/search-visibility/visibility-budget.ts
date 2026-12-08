import { createHash } from "node:crypto";
import type { VisibilityReleaseReason } from "./visibility-charge-policy";
import { mayReleaseVisibilityCredits } from "./visibility-charge-policy";
import {
  visibilityDailyCreditCap,
  visibilityUsageLane,
  type VisibilityUsageLane,
  VISIBILITY_CACHE_TTL_HOURS,
} from "./visibility-budget-config";

const CACHE_TTL_MS = VISIBILITY_CACHE_TTL_HOURS * 60 * 60 * 1000;

export type VisibilityBudgetGate =
  | { ok: true; cached: unknown | null; creditsUsed: number | null; charged: boolean }
  | {
      ok: false;
      reason:
        | "credit_cap"
        | "shared_quota_not_configured"
        | "shared_quota_unavailable"
        | "invalid_budget";
    };

export type VisitorCheckGate =
  | { ok: true; userChecks: number; fullChecks: number }
  | {
      ok: false;
      reason: "user_daily_cap" | "full_check_cap" | "invalid_budget" | "shared_quota_unavailable";
    };

export type AffordGate =
  | { ok: true; creditsUsed: number; cap: number }
  | { ok: false; reason: "credit_cap" | "invalid_budget" | "shared_quota_unavailable"; creditsUsed?: number; cap?: number };

type LaneLedger = { creditsUsed: number; fullChecks: number };
type MemoryCache = { at: number; payload: unknown };

function memoryState(): {
  day: string;
  lane: VisibilityUsageLane;
  ledger: LaneLedger;
  userChecks: Map<string, number>;
  cache: Map<string, MemoryCache>;
  chain: Promise<void>;
} {
  const g = globalThis as typeof globalThis & {
    __adwrksVisibilityBudget?: {
      day: string;
      lane: VisibilityUsageLane;
      ledger: LaneLedger;
      userChecks: Map<string, number>;
      cache: Map<string, MemoryCache>;
      chain: Promise<void>;
    };
  };
  if (!g.__adwrksVisibilityBudget) {
    g.__adwrksVisibilityBudget = {
      day: "",
      lane: "prod",
      ledger: { creditsUsed: 0, fullChecks: 0 },
      userChecks: new Map(),
      cache: new Map(),
      chain: Promise.resolve(),
    };
  }
  return g.__adwrksVisibilityBudget;
}

function syncMemoryDay(lane: VisibilityUsageLane): void {
  const state = memoryState();
  const today = dayKey();
  if (state.day !== today || state.lane !== lane) {
    state.day = today;
    state.lane = lane;
    state.ledger = { creditsUsed: 0, fullChecks: 0 };
    state.userChecks = new Map();
  }
}

export { visibilityCreditReserve, visibilityDailyCreditCap } from "./visibility-budget-config";
export { visibilityMaxFullChecksPerDay, visibilityProviderLowBalanceAlert, visibilityUsageLane } from "./visibility-budget-config";

export function visibilityBudgetStore(): "memory" | "supabase" | "off" {
  const raw = process.env.VISIBILITY_BUDGET_STORE?.trim().toLowerCase();
  if (raw === "memory") return "memory";
  if (raw === "off") return "off";
  if (process.env.SUPABASE_URL?.trim() && (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim()) {
    return "supabase";
  }
  return "off";
}

export function sharedVisitorQuotaEnabled(): boolean {
  return visibilityBudgetStore() === "supabase";
}

function dayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function visibilityCacheKey(parts: Record<string, string>): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

async function withMemoryLock<T>(fn: () => Promise<T> | T): Promise<T> {
  const state = memoryState();
  const run = state.chain.then(fn, fn);
  state.chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function laneCaps(lane: VisibilityUsageLane): { prod: number; qa: number } {
  return {
    prod: visibilityDailyCreditCap("prod"),
    qa: visibilityDailyCreditCap("qa"),
  };
}

async function consumeVisitorMemory(userKey: string, userLimit: number, fullLimit: number): Promise<VisitorCheckGate> {
  return withMemoryLock(() => {
    const lane = visibilityUsageLane();
    syncMemoryDay(lane);
    const state = memoryState();
  const userCount = state.userChecks.get(userKey) ?? 0;
    if (userCount >= userLimit) return { ok: false, reason: "user_daily_cap" };
    if (state.ledger.fullChecks >= fullLimit) return { ok: false, reason: "full_check_cap" };
    state.userChecks.set(userKey, userCount + 1);
    state.ledger.fullChecks += 1;
    return { ok: true, userChecks: userCount + 1, fullChecks: state.ledger.fullChecks };
  });
}

async function assertAffordableMemory(estimated: number, lane: VisibilityUsageLane): Promise<AffordGate> {
  return withMemoryLock(() => {
    syncMemoryDay(lane);
    const cap = visibilityDailyCreditCap(lane);
    const used = memoryState().ledger.creditsUsed;
    if (used + estimated > cap) {
      return { ok: false, reason: "credit_cap", creditsUsed: used, cap };
    }
    return { ok: true, creditsUsed: used, cap };
  });
}

async function reserveMemory(credits: number, cacheKey: string, lane: VisibilityUsageLane): Promise<VisibilityBudgetGate> {
  return withMemoryLock(() => {
    syncMemoryDay(lane);
    const state = memoryState();
    const hit = state.cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return { ok: true, cached: hit.payload, creditsUsed: null, charged: false };
    }
    const cap = visibilityDailyCreditCap(lane);
    if (state.ledger.creditsUsed + credits > cap) return { ok: false, reason: "credit_cap" };
    state.ledger.creditsUsed += credits;
    return { ok: true, cached: null, creditsUsed: state.ledger.creditsUsed, charged: true };
  });
}

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

async function supabaseRpc(name: string, body: unknown): Promise<Response> {
  const config = supabaseConfig();
  if (!config) throw new Error("shared_quota_not_configured");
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

async function consumeVisitorSupabase(userKey: string, userLimit: number, fullLimit: number): Promise<VisitorCheckGate> {
  try {
    const lane = visibilityUsageLane();
    const res = await supabaseRpc("visibility_consume_visitor_check", {
      p_day: dayKey(),
      p_user_key: userKey,
      p_user_limit: userLimit,
      p_full_limit: fullLimit,
      p_lane: lane,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      user_checks?: number;
      full_checks?: number;
    };
    if (!json.ok) {
      if (json.reason === "user_daily_cap" || json.reason === "full_check_cap") {
        return { ok: false, reason: json.reason };
      }
      return { ok: false, reason: "shared_quota_unavailable" };
    }
    return { ok: true, userChecks: json.user_checks ?? 0, fullChecks: json.full_checks ?? 0 };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function assertAffordableSupabase(estimated: number): Promise<AffordGate> {
  try {
    const lane = visibilityUsageLane();
    const caps = laneCaps(lane);
    const res = await supabaseRpc("visibility_assert_full_check_affordable", {
      p_day: dayKey(),
      p_estimated_credits: estimated,
      p_lane: lane,
      p_prod_cap: caps.prod,
      p_qa_cap: caps.qa,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      credits_used?: number;
      cap?: number;
    };
    if (!json.ok) {
      return {
        ok: false,
        reason: json.reason === "credit_cap" ? "credit_cap" : "invalid_budget",
        creditsUsed: json.credits_used,
        cap: json.cap,
      };
    }
    return { ok: true, creditsUsed: json.credits_used ?? 0, cap: json.cap ?? visibilityDailyCreditCap(lane) };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function reserveSupabase(credits: number, cacheKey: string): Promise<VisibilityBudgetGate> {
  try {
    const lane = visibilityUsageLane();
    const caps = laneCaps(lane);
    const res = await supabaseRpc("visibility_reserve_credits", {
      p_day: dayKey(),
      p_credits: credits,
      p_cache_key: cacheKey,
      p_lane: lane,
      p_prod_cap: caps.prod,
      p_qa_cap: caps.qa,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      cached?: unknown;
      credits_used?: number;
      charged?: boolean;
    };
    if (!json.ok) {
      return { ok: false, reason: json.reason === "credit_cap" ? "credit_cap" : "shared_quota_unavailable" };
    }
    return {
      ok: true,
      cached: json.cached ?? null,
      creditsUsed: json.credits_used ?? null,
      charged: json.charged ?? true,
    };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

export async function consumeSharedVisitorCheck(input: {
  userKey: string;
  userLimit: number;
  fullLimit: number;
}): Promise<VisitorCheckGate> {
  if (!input.userKey || input.userLimit <= 0 || input.fullLimit <= 0) {
    return { ok: false, reason: "invalid_budget" };
  }
  const store = visibilityBudgetStore();
  if (store === "memory") {
    return consumeVisitorMemory(input.userKey, input.userLimit, input.fullLimit);
  }
  if (store === "supabase") {
    return consumeVisitorSupabase(input.userKey, input.userLimit, input.fullLimit);
  }
  return { ok: false, reason: "shared_quota_unavailable" };
}

export async function assertFullCheckAffordable(estimatedCredits: number): Promise<AffordGate> {
  if (estimatedCredits <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "memory") return assertAffordableMemory(estimatedCredits, visibilityUsageLane());
  if (store === "supabase") return assertAffordableSupabase(estimatedCredits);
  return { ok: false, reason: "shared_quota_unavailable" };
}

export async function reserveVisibilitySpend(input: {
  credits: number;
  cacheKey: string;
}): Promise<VisibilityBudgetGate> {
  if (input.credits <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "memory") return reserveMemory(input.credits, input.cacheKey, visibilityUsageLane());
  if (store === "supabase") return reserveSupabase(input.credits, input.cacheKey);
  return { ok: false, reason: "shared_quota_not_configured" };
}

export async function releaseVisibilitySpend(credits: number, reason: VisibilityReleaseReason): Promise<void> {
  if (credits <= 0 || !mayReleaseVisibilityCredits(reason)) return;
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
      const lane = visibilityUsageLane();
      syncMemoryDay(lane);
      memoryState().ledger.creditsUsed = Math.max(0, memoryState().ledger.creditsUsed - credits);
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    const res = await supabaseRpc("visibility_release_credits", {
      p_day: dayKey(),
      p_credits: credits,
      p_lane: visibilityUsageLane(),
      p_reason: reason,
    });
    if (!res.ok) {
      console.warn("[visibility-budget] release rejected", res.status);
    }
  } catch {
    console.warn("[visibility-budget] release failed");
  }
}

export async function markVisibilityChargeUncertain(input: {
  credits: number;
  cacheKey: string;
  note: string;
}): Promise<void> {
  if (input.credits <= 0) return;
  const store = visibilityBudgetStore();
  if (store === "memory") {
    console.warn("[visibility-budget] uncertain_charge", {
      credits: input.credits,
      cacheKey: input.cacheKey.slice(0, 12),
      note: input.note,
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    await supabaseRpc("visibility_mark_uncertain_charge", {
      p_day: dayKey(),
      p_lane: visibilityUsageLane(),
      p_credits: input.credits,
      p_cache_key: input.cacheKey,
      p_note: input.note,
    });
  } catch {
    console.warn("[visibility-budget] uncertain_charge failed");
  }
}

export async function reconcileProviderCredits(input: {
  balanceBefore: number;
  balanceAfter: number;
  attemptedCredits: number;
  cacheKey: string;
}): Promise<"not_charged" | "charged" | "uncertain"> {
  const delta = input.balanceBefore - input.balanceAfter;
  if (delta <= 0) {
    await releaseVisibilitySpend(input.attemptedCredits, "reconciliation_no_charge");
    return "not_charged";
  }
  if (delta >= input.attemptedCredits) return "charged";
  await markVisibilityChargeUncertain({
    credits: input.attemptedCredits,
    cacheKey: input.cacheKey,
    note: `reconcile_delta_${delta}_expected_${input.attemptedCredits}`,
  });
  return "uncertain";
}

export async function storeVisibilityCache(cacheKey: string, payload: unknown): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
      syncMemoryDay(visibilityUsageLane());
      memoryState().cache.set(cacheKey, { at: Date.now(), payload });
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    await supabaseRpc("visibility_store_cache", { p_cache_key: cacheKey, p_payload: payload });
  } catch {
    /* cache write must not hide a finished check */
  }
}