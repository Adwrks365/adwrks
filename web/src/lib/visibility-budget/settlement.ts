import { businessAiProviderMode } from "@/lib/business-visibility/ai-provider-mode";
import { DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD } from "@/lib/business-visibility/domain-authority";
import type { BusinessVisibilityReport } from "@/lib/business-visibility/types";
import { visibilityProviderMode } from "@/lib/search-visibility/provider-mode";
import { OPENAI_VISIBILITY_RESERVE_USD } from "./config";
import { PUBLIC_PROFILE_SERP_RESERVE_USD } from "./estimate";
import type { BudgetReservation } from "./store-types";
import { dataForSeoCredentialsConfigured } from "./paid-providers";

export type BusinessSpendAssessment = {
  committedUsd: number;
  costKnown: boolean;
  paidCallsAttempted: boolean;
};

export function assessBusinessVisibilitySpend(report: BusinessVisibilityReport): BusinessSpendAssessment {
  let committedUsd = 0;
  let costKnown = true;
  let paidCallsAttempted = false;

  if (visibilityProviderMode() === "live") {
    paidCallsAttempted = true;
    const googleCost = report.googleSearch?.providerCostUsd;
    if (googleCost != null) {
      committedUsd += googleCost;
    } else if (report.googleSearch) {
      costKnown = false;
    }
  }

  if (businessAiProviderMode() === "live") {
    const ran = report.aiQueries.some((q) => !q.rawError);
    if (ran) {
      paidCallsAttempted = true;
      committedUsd += OPENAI_VISIBILITY_RESERVE_USD;
      costKnown = false;
    }
  }

  if (dataForSeoCredentialsConfigured() && report.publicProfileSearchCompleted) {
    paidCallsAttempted = true;
    committedUsd += PUBLIC_PROFILE_SERP_RESERVE_USD;
    costKnown = false;
  }

  if (report.domainAuthority?.provider === "dataforseo") {
    paidCallsAttempted = true;
    committedUsd += DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD;
  }

  return {
    committedUsd: Number(Math.max(0, committedUsd).toFixed(4)),
    costKnown,
    paidCallsAttempted,
  };
}

export type SettlementPlan =
  | { action: "release" }
  | { action: "finalize"; committedUsd: number; conservative: boolean };

export function planSettlement(
  assessment: BusinessSpendAssessment,
  reservation: BudgetReservation,
  runFailed: boolean,
): SettlementPlan {
  if (!assessment.paidCallsAttempted && (runFailed || assessment.committedUsd === 0)) {
    return { action: "release" };
  }
  if (!assessment.costKnown || runFailed) {
    return { action: "finalize", committedUsd: reservation.reservedUsd, conservative: true };
  }
  return { action: "finalize", committedUsd: assessment.committedUsd, conservative: false };
}

export function assessSearchVisibilitySpend(
  providerCostUsd: number | null | undefined,
  runFailed: boolean,
): { committedUsd: number; costKnown: boolean; paidCallsAttempted: boolean } {
  if (runFailed) {
    return { committedUsd: 0, costKnown: false, paidCallsAttempted: true };
  }
  if (providerCostUsd != null) {
    return { committedUsd: providerCostUsd, costKnown: true, paidCallsAttempted: true };
  }
  return { committedUsd: 0, costKnown: false, paidCallsAttempted: true };
}