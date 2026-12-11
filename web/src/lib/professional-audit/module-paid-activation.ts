import type { ProfessionalAuditModuleId } from "./types";
import { professionalAuditPaidProvidersAllowed } from "./budget-config";

const MODULE_PAID_ENV: Partial<Record<ProfessionalAuditModuleId, string>> = {
  google_visibility: "PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID",
  ai_visibility: "PROFESSIONAL_AUDIT_MODULE_AI_VISIBILITY_PAID",
};

/** Per-module paid activation (default off). Requires global PROFESSIONAL_AUDIT_ALLOW_PAID. */
export function professionalAuditModulePaidEnabled(moduleId: ProfessionalAuditModuleId): boolean {
  if (!professionalAuditPaidProvidersAllowed()) return false;
  const key = MODULE_PAID_ENV[moduleId];
  if (!key) return false;
  const v = process.env[key]?.trim().toLowerCase();
  return v === "1" || v === "true";
}

export function professionalAuditModulePaidEnvName(moduleId: ProfessionalAuditModuleId): string | null {
  return MODULE_PAID_ENV[moduleId] ?? null;
}