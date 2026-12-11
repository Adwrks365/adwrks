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

/** Never enable mock/fixture paths on live Vercel Production — avoids demo data as real. */
export function professionalAuditNonProductionDevToolsAllowed(): boolean {
  return !(process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production");
}

/** When true, entire audit uses fixtures (dev only). */
export function professionalAuditMockMode(): boolean {
  if (!professionalAuditNonProductionDevToolsAllowed()) return false;
  const v = process.env.PROFESSIONAL_AUDIT_MOCK?.trim().toLowerCase();
  return v === "1" || v === "true";
}

/** Local/CI Google Visibility fixtures — never on Vercel Production. */
export function professionalAuditGoogleVisibilityFixtureAllowed(): boolean {
  if (!professionalAuditNonProductionDevToolsAllowed()) return false;
  return process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIXTURE?.trim() === "1";
}

/** Live free engines (site-check, wave2, PSI). Default on in Preview unless MOCK=1. */
export function professionalAuditLiveFreeModulesEnabled(): boolean {
  if (professionalAuditMockMode()) return false;
  const v = process.env.PROFESSIONAL_AUDIT_LIVE_FREE_MODULES?.trim().toLowerCase();
  if (v === "0" || v === "false") return false;
  return true;
}