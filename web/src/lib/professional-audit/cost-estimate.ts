import {
  PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
  professionalAuditPaidProvidersAllowed,
} from "./budget-config";
import { professionalAuditModulePaidEnabled } from "./module-paid-activation";
import { professionalBudgetSnapshot } from "./professional-budget";
import { estimateModule } from "./module-registry";
import type { ProfessionalAuditEstimate, ProfessionalAuditInput, ProfessionalAuditModuleId } from "./types";

export function buildProfessionalAuditEstimate(
  moduleIds: ProfessionalAuditModuleId[],
  input?: Pick<ProfessionalAuditInput, "googleVisibility" | "market" | "locationLabel">,
): ProfessionalAuditEstimate {
  const unique = [...new Set(moduleIds)];
  const modules = unique.map((id) => estimateModule(id, input));
  const totalUsdTypical = modules.reduce((s, m) => s + m.costUsdTypical, 0);
  const totalUsdMax = modules.reduce((s, m) => s + m.costUsdMax, 0);
  const hasPaidEstimate = modules.some((m) => m.costUsdMax > 0);
  const paidModulesExecutionReady = unique.some(
    (id) => (id === "google_visibility" || id === "ai_visibility") && professionalAuditModulePaidEnabled(id),
  );
  const snap = professionalBudgetSnapshot();
  return {
    modules,
    totalUsdTypical,
    totalUsdMax,
    dailyBudgetUsdRemaining: snap.dailyRemainingUsd,
    monthlyBudgetUsdRemaining: snap.monthlyRemainingUsd,
    perRunCapUsd: PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
    requiresExplicitApproval: true,
    paidProvidersReady: professionalAuditPaidProvidersAllowed() && paidModulesExecutionReady,
    allModulesFreeOfApiCost: !hasPaidEstimate && totalUsdMax <= 0,
    selectedModuleCount: modules.length,
  };
}

/** Budget reservation must use conservative max (not typical). */
export function professionalAuditReserveUsd(estimate: ProfessionalAuditEstimate): number {
  return estimate.totalUsdMax;
}