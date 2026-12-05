import {
  consumeVisibilityReport,
  readVisibilityUsage,
  type VisibilityUsage,
} from "@/lib/search-visibility/quota";
import {
  VISIBILITY_DAILY_SPEND_CAP_USD,
  VISIBILITY_GLOBAL_DAILY_REPORTS,
  utcDayKey,
} from "./config";
import { estimatePaidVisibilityReportUsd } from "./estimate";
import { logVisibilityBudgetAcquire, logVisibilityBudgetSettle } from "./admin-log";
import { getVisibilityBudgetStore } from "./store";
import type { BudgetReservation } from "./store-types";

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
}): Promise<PaidVisibilityGateResult> {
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
  });

  const store = getVisibilityBudgetStore();
  const dayKey = utcDayKey();
  const acquired = await store.acquire({
    dayKey,
    reportDelta: 1,
    reserveUsd,
    maxReports: Math.max(1, VISIBILITY_GLOBAL_DAILY_REPORTS),
    maxSpendUsd: Math.max(0, VISIBILITY_DAILY_SPEND_CAP_USD),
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
        limit: VISIBILITY_GLOBAL_DAILY_REPORTS,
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

export async function settlePaidVisibilityReport(input: {
  reservation: BudgetReservation;
  committedUsd: number;
  route: string;
  checkId?: string;
  success: boolean;
}): Promise<void> {
  const store = getVisibilityBudgetStore();
  const commit = input.success
    ? Math.min(Math.max(0, input.committedUsd), input.reservation.reservedUsd)
    : 0;

  if (input.success && commit > 0) {
    await store.finalize(input.reservation.id, commit);
  } else {
    await store.release(input.reservation.id);
  }

  logVisibilityBudgetSettle({
    reservation: input.reservation,
    committedUsd: commit,
    released: !input.success || commit === 0,
    route: input.route,
    checkId: input.checkId,
  });
}