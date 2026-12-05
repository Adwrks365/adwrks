import {
  consumeVisibilityReport,
  readVisibilityUsage,
  type VisibilityUsage,
} from "@/lib/search-visibility/quota";
import {
  utcDayKey,
  validateVisibilityBudgetConfig,
  visibilityDailySpendCapUsd,
  visibilityGlobalDailyReports,
} from "./config";
import { estimatePaidVisibilityReportUsd } from "./estimate";
import { logVisibilityBudgetAcquire, logVisibilityBudgetOverrun, logVisibilityBudgetSettle } from "./admin-log";
import { getVisibilityBudgetStore } from "./store";
import type { BudgetReservation } from "./store-types";
import type { SettlementPlan } from "./settlement";

export type VisibilityQuotaMessage =
  | "daily_limit"
  | "site_daily_limit"
  | "budget_exhausted"
  | "unavailable";

export type PaidVisibilityGateSuccess = {
  ok: true;
  usage: VisibilityUsage;
  reservation: BudgetReservation;
  reserveUsd: number;
};

export type PaidVisibilityGateFailure = {
  ok: false;
  status: 429 | 503;
  message: VisibilityQuotaMessage;
  limit?: number;
  remaining?: number;
  reason?: string;
};

export type PaidVisibilityGateResult = PaidVisibilityGateSuccess | PaidVisibilityGateFailure;

export async function beginPaidVisibilityReport(input: {
  route: string;
  phraseCount?: number;
  includeOpenAi?: boolean;
  includePublicProfileSearch?: boolean;
  includeBacklinks?: boolean;
  includeOrganicSerp?: boolean;
}): Promise<PaidVisibilityGateResult> {
  const configCheck = validateVisibilityBudgetConfig();
  if (!configCheck.ok) {
    return {
      ok: false,
      status: 503,
      message: "unavailable",
      reason: configCheck.reason,
    };
  }

  const store = getVisibilityBudgetStore();
  if (!store) {
    return {
      ok: false,
      status: 503,
      message: "unavailable",
      reason: "budget_store_unavailable",
    };
  }

  const usageBefore = await readVisibilityUsage();
  if (!usageBefore) {
    return {
      ok: false,
      status: 503,
      message: "unavailable",
      reason: "quota_cookie_unavailable",
    };
  }
  if (usageBefore.remaining <= 0) {
    return {
      ok: false,
      status: 429,
      message: "daily_limit",
      limit: usageBefore.limit,
      remaining: 0,
    };
  }

  const { reserveUsd } = estimatePaidVisibilityReportUsd({
    phraseCount: input.phraseCount,
    includeOpenAi: input.includeOpenAi,
    includePublicProfileSearch: input.includePublicProfileSearch,
    includeBacklinks: input.includeBacklinks,
    includeOrganicSerp: input.includeOrganicSerp,
  });

  const dayKey = utcDayKey();
  const maxReports = visibilityGlobalDailyReports();
  const maxSpend = visibilityDailySpendCapUsd();
  const acquired = await store.acquire({
    dayKey,
    reportDelta: 1,
    reserveUsd,
    maxReports: Math.max(1, maxReports),
    maxSpendUsd: maxSpend,
  });

  logVisibilityBudgetAcquire({
    ok: acquired.ok,
    reason: acquired.ok ? undefined : acquired.reason,
    reservationId: acquired.ok ? acquired.reservation.id : undefined,
    reserveUsd,
    reportCount: acquired.ok ? acquired.reportCount : acquired.reportCount,
    spendReservedUsd: acquired.ok ? acquired.spendReservedUsd : acquired.spendReservedUsd,
    spendCommittedUsd: acquired.ok ? acquired.spendCommittedUsd : acquired.spendCommittedUsd,
    route: input.route,
  });

  if (!acquired.ok) {
    if (acquired.reason === "site_daily_limit") {
      return {
        ok: false,
        status: 429,
        message: "site_daily_limit",
        limit: maxReports,
        remaining: 0,
      };
    }
    if (acquired.reason === "budget_exhausted") {
      return {
        ok: false,
        status: 429,
        message: "budget_exhausted",
      };
    }
    return {
      ok: false,
      status: 503,
      message: "unavailable",
      reason: "budget_store_unavailable",
    };
  }

  const usageAfterCookie = await consumeVisibilityReport();
  if (!usageAfterCookie) {
    await store.release(acquired.reservation.id);
    return {
      ok: false,
      status: 503,
      message: "unavailable",
      reason: "quota_cookie_unavailable",
    };
  }

  return {
    ok: true,
    usage: usageAfterCookie,
    reservation: acquired.reservation,
    reserveUsd,
  };
}

export async function applyVisibilitySettlement(input: {
  reservation: BudgetReservation;
  plan: SettlementPlan;
  route: string;
  checkId?: string;
}): Promise<void> {
  const store = getVisibilityBudgetStore();
  if (!store) return;

  if (input.plan.action === "release") {
    await store.release(input.reservation.id);
    logVisibilityBudgetSettle({
      reservation: input.reservation,
      committedUsd: 0,
      released: true,
      route: input.route,
      checkId: input.checkId,
      conservative: false,
    });
    return;
  }

  const result = await store.finalize(input.reservation.id, input.plan.committedUsd);
  if (result.overBudget && (result.overrunUsd ?? 0) > 0) {
    logVisibilityBudgetOverrun({
      reservationId: input.reservation.id,
      reservedUsd: input.reservation.reservedUsd,
      committedUsd: result.committedUsd ?? input.plan.committedUsd,
      overrunUsd: result.overrunUsd ?? 0,
      route: input.route,
      checkId: input.checkId,
      conservative: input.plan.conservative,
    });
  }

  logVisibilityBudgetSettle({
    reservation: input.reservation,
    committedUsd: result.committedUsd ?? input.plan.committedUsd,
    released: false,
    route: input.route,
    checkId: input.checkId,
    conservative: input.plan.conservative,
    overrunUsd: result.overrunUsd,
  });
}