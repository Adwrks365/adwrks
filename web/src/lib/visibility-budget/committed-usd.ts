import type { BusinessVisibilityReport } from "@/lib/business-visibility/types";
import { assessBusinessVisibilitySpend, assessSearchVisibilitySpend, planSettlement } from "./settlement";
import type { BudgetReservation } from "./store-types";

/** @deprecated Use assessBusinessVisibilitySpend + planSettlement */
export function committedUsdFromBusinessVisibilityReport(
  report: BusinessVisibilityReport,
  reservationReservedUsd: number,
): number {
  const assessment = assessBusinessVisibilitySpend(report);
  const plan = planSettlement(assessment, { id: "", dayKey: "", reservedUsd: reservationReservedUsd }, false);
  if (plan.action === "release") return 0;
  return plan.committedUsd;
}

/** @deprecated Use assessSearchVisibilitySpend + planSettlement */
export function committedUsdFromSearchVisibilityReport(
  providerCostUsd: number | null | undefined,
  reservationReservedUsd: number,
): number {
  const assessment = assessSearchVisibilitySpend(providerCostUsd, false);
  const plan = planSettlement(
    { ...assessment, committedUsd: assessment.committedUsd },
    { id: "", dayKey: "", reservedUsd: reservationReservedUsd },
    false,
  );
  if (plan.action === "release") return 0;
  return plan.committedUsd;
}

export { assessBusinessVisibilitySpend, assessSearchVisibilitySpend, planSettlement };