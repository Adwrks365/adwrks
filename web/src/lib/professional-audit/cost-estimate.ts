import {
  PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
  professionalAuditPaidProvidersAllowed,
} from "./budget-config";
import { estimateModule } from "./module-registry";
import type { ProfessionalAuditEstimate, ProfessionalAuditModuleId } from "./types";

export function buildProfessionalAuditEstimate(
  moduleIds: ProfessionalAuditModuleId[],
): ProfessionalAuditEstimate {
  const unique = [...new Set(moduleIds)];
  const modules = unique.map((id) => estimateModule(id));
  const totalUsdTypical = modules.reduce((s, m) => s + m.costUsdTypical, 0);
  const totalUsdMax = modules.reduce((s, m) => s + m.costUsdMax, 0);
  const hasPaid = modules.some((m) => m.costUsdMax > 0);
  return {
    modules,
    totalUsdTypical,
    totalUsdMax,
    dailyBudgetUsdRemaining: PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
    monthlyBudgetUsdRemaining: PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
    perRunCapUsd: PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
    requiresExplicitApproval: true,
    paidProvidersReady: professionalAuditPaidProvidersAllowed() && hasPaid,
  };
}