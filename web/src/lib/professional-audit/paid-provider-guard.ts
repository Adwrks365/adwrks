import { professionalAuditMockMode, professionalAuditPaidProvidersAllowed } from "./budget-config";
import { professionalBudgetStore } from "./professional-budget-config";
import { assertProfessionalBudgetForPaidModule } from "./professional-budget";

export type PaidProviderBlockReason =
  | "mock_mode"
  | "paid_not_allowed"
  | "budget_store_invalid"
  | "budget_unavailable"
  | "daily_cap"
  | "monthly_cap"
  | "per_run_cap";

export type PaidProviderGate =
  | { ok: true }
  | { ok: false; reason: PaidProviderBlockReason };

/** Server-side gate before any paid provider HTTP call. */
export async function assertPaidProviderInvocationAllowed(input: {
  checkId: string;
  estimatedUsd: number;
}): Promise<PaidProviderGate> {
  if (professionalAuditMockMode()) return { ok: false, reason: "mock_mode" };
  if (!professionalAuditPaidProvidersAllowed()) return { ok: false, reason: "paid_not_allowed" };
  const store = professionalBudgetStore();
  if (store === "memory" || store === "off") return { ok: false, reason: "budget_store_invalid" };
  const budget = await assertProfessionalBudgetForPaidModule(input.checkId, input.estimatedUsd);
  if (!budget.ok) {
    return {
      ok: false,
      reason:
        budget.code === "budget_unavailable"
          ? "budget_unavailable"
          : budget.code === "monthly_cap"
            ? "monthly_cap"
            : budget.code === "per_run_cap"
              ? "per_run_cap"
              : "daily_cap",
    };
  }
  return { ok: true };
}