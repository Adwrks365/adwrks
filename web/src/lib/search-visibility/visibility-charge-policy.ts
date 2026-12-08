/** When it is safe to return reserved shared credits to the daily cap. */
export type VisibilityReleaseReason =
  | "settlement_surplus"
  | "reservation_void_before_provider_call"
  | "reconciliation_no_charge";

export type VisibilityChargeDisposition = "confirmed" | "uncertain" | "not_charged";

export function mayReleaseVisibilityCredits(reason: VisibilityReleaseReason): boolean {
  return (
    reason === "settlement_surplus" ||
    reason === "reservation_void_before_provider_call" ||
    reason === "reconciliation_no_charge"
  );
}

export const mayReleaseVisibilitySpend = mayReleaseVisibilityCredits;