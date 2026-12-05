import { getSupabaseBudgetConfig } from "./config";
import type { BudgetAcquireResult, BudgetDaySnapshot, VisibilityBudgetStore } from "./store-types";

async function supabaseRpc<T>(fn: string, body: unknown): Promise<T | null> {
  const config = getSupabaseBudgetConfig();
  if (!config) return null;
  const url = `${config.url}/rest/v1/rpc/${fn}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        apikey: config.secretKey,
        Authorization: `Bearer ${config.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[visibility-budget] supabase rpc failed", fn, res.status, await res.text().catch(() => ""));
      return null;
    }
    return (await res.json()) as T;
  } catch (error) {
    console.error("[visibility-budget] supabase rpc error", fn, error);
    return null;
  }
}

type AcquireRpc = {
  ok?: boolean;
  reason?: string;
  reservation_id?: string;
  report_count?: number;
  spend_reserved_usd?: number;
  spend_committed_usd?: number;
};

export function createSupabaseVisibilityBudgetStore(): VisibilityBudgetStore {
  return {
    async acquire(input) {
      const raw = await supabaseRpc<AcquireRpc>("visibility_budget_acquire", {
        p_day: input.dayKey,
        p_report_delta: input.reportDelta,
        p_reserve_usd: input.reserveUsd,
        p_max_reports: input.maxReports,
        p_max_spend_usd: input.maxSpendUsd,
      });
      if (!raw) return { ok: false, reason: "store_unavailable" };
      if (!raw.ok) {
        const reason = raw.reason === "site_daily_limit" || raw.reason === "budget_exhausted"
          ? raw.reason
          : "store_unavailable";
        return {
          ok: false,
          reason,
          reportCount: raw.report_count,
          spendReservedUsd: Number(raw.spend_reserved_usd ?? 0),
          spendCommittedUsd: Number(raw.spend_committed_usd ?? 0),
        };
      }
      if (!raw.reservation_id) return { ok: false, reason: "store_unavailable" };
      return {
        ok: true,
        reservation: {
          id: raw.reservation_id,
          dayKey: input.dayKey,
          reservedUsd: input.reserveUsd,
        },
        reportCount: Number(raw.report_count ?? 0),
        spendReservedUsd: Number(raw.spend_reserved_usd ?? 0),
        spendCommittedUsd: Number(raw.spend_committed_usd ?? 0),
      };
    },

    async finalize(reservationId, committedUsd) {
      const raw = await supabaseRpc<{
        ok?: boolean;
        noop?: boolean;
        committed_usd?: number;
        overrun_usd?: number;
        over_budget?: boolean;
      }>("visibility_budget_finalize", {
        p_reservation_id: reservationId,
        p_committed_usd: committedUsd,
      });
      if (!raw?.ok) return { ok: false };
      return {
        ok: true,
        noop: raw.noop,
        committedUsd: raw.committed_usd != null ? Number(raw.committed_usd) : undefined,
        overrunUsd: raw.overrun_usd != null ? Number(raw.overrun_usd) : undefined,
        overBudget: raw.over_budget,
      };
    },

    async release(reservationId) {
      const raw = await supabaseRpc<{
        ok?: boolean;
        noop?: boolean;
        committed_usd?: number;
      }>("visibility_budget_release", {
        p_reservation_id: reservationId,
      });
      return {
        ok: Boolean(raw?.ok),
        noop: raw?.noop,
        committedUsd: raw?.committed_usd != null ? Number(raw.committed_usd) : undefined,
      };
    },

    async snapshot(dayKey) {
      const config = getSupabaseBudgetConfig();
      if (!config) return null;
      const filter = encodeURIComponent(`day_key=eq.${dayKey}`);
      const url = `${config.url}/rest/v1/visibility_budget_daily?${filter}&select=day_key,report_count,spend_reserved_usd,spend_committed_usd`;
      try {
        const res = await fetch(url, {
          headers: {
            apikey: config.secretKey,
            Authorization: `Bearer ${config.secretKey}`,
          },
          cache: "no-store",
        });
        if (!res.ok) return null;
        const rows = (await res.json()) as Array<{
          day_key: string;
          report_count: number;
          spend_reserved_usd: number;
          spend_committed_usd: number;
        }>;
        const row = rows[0];
        if (!row) {
          return {
            dayKey,
            reportCount: 0,
            spendReservedUsd: 0,
            spendCommittedUsd: 0,
          };
        }
        const snap: BudgetDaySnapshot = {
          dayKey: row.day_key,
          reportCount: row.report_count,
          spendReservedUsd: Number(row.spend_reserved_usd),
          spendCommittedUsd: Number(row.spend_committed_usd),
        };
        return snap;
      } catch {
        return null;
      }
    },
  };
}