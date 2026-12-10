/**
 * Proposed professional-audit caps (NOT approved for production spend).
 * Isolated from public tools $1/day (visibility_free).
 */

export const PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD = 5;
export const PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD = 50;
export const PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD = 0.5;

export function professionalAuditBudgetEnforced(): boolean {
  const v = process.env.PROFESSIONAL_AUDIT_BUDGET_ENFORCE?.trim().toLowerCase();
  return v === "1" || v === "true";
}

export function professionalAuditPaidProvidersAllowed(): boolean {
  const v = process.env.PROFESSIONAL_AUDIT_ALLOW_PAID?.trim().toLowerCase();
  return v === "1" || v === "true";
}

export function professionalAuditMockMode(): boolean {
  const v = process.env.PROFESSIONAL_AUDIT_MOCK?.trim().toLowerCase();
  if (v === "0" || v === "false") return false;
  return true;
}

export function professionalAuditLiveFreeModulesAllowed(): boolean {
  const v = process.env.PROFESSIONAL_AUDIT_LIVE_FREE_MODULES?.trim().toLowerCase();
  return v === "1" || v === "true";
}