import { professionalAuditMockMode, professionalAuditPaidProvidersAllowed } from "./budget-config";
import {
  hebrewMessageForActivationViolation,
  violationsForGoogleVisibilityActivation,
} from "./google-visibility-activation-guard";
import { normalizeGoogleVisibilitySettings } from "./google-visibility-config";
import { professionalAuditModulePaidEnabled } from "./module-paid-activation";
import { professionalProviderPreflight } from "./professional-provider-preflight";
import { professionalBudgetStore } from "./professional-budget-config";
import { assertProfessionalBudgetForPaidModule } from "./professional-budget";
import type { ProfessionalAuditInput, ProfessionalAuditModuleId } from "./types";

export type PaidProviderBlockReason =
  | "mock_mode"
  | "paid_not_allowed"
  | "module_not_enabled"
  | "activation_limits"
  | "provider_preflight_failed"
  | "budget_store_invalid"
  | "budget_unavailable"
  | "daily_cap"
  | "monthly_cap"
  | "per_run_cap";

export type PaidProviderGate =
  | { ok: true }
  | { ok: false; reason: PaidProviderBlockReason; messageHe: string };

function hebrewForBudgetReason(reason: PaidProviderBlockReason): string {
  switch (reason) {
    case "budget_store_invalid":
      return "תקציב מקצועי לא מחובר ל-Supabase — קריאות בתשלום חסומות.";
    case "budget_unavailable":
      return "תקציב מקצועי לא זמין.";
    case "daily_cap":
      return "חריגה מהתקרה היומית המקצועית המוצעת.";
    case "monthly_cap":
      return "חריגה מהתקרה החודשית המקצועית המוצעת.";
    case "per_run_cap":
      return "עלות מרבית לבדיקה חורגת מהתקרה לבדיקה.";
    default:
      return "תקציב מקצועי חוסם את ההרצה.";
  }
}

/** Server-side gate before any paid provider HTTP call (does not replace run-level reservation). */
export async function assertPaidProviderInvocationAllowed(input: {
  checkId: string;
  estimatedUsd: number;
  moduleId: ProfessionalAuditModuleId;
  auditInput?: ProfessionalAuditInput;
  skipProviderBalanceCheck?: boolean;
}): Promise<PaidProviderGate> {
  if (professionalAuditMockMode()) {
    return { ok: false, reason: "mock_mode", messageHe: "מצב Mock — אין קריאות ספק." };
  }
  if (!professionalAuditPaidProvidersAllowed()) {
    return {
      ok: false,
      reason: "paid_not_allowed",
      messageHe: "ספק בתשלום לא מאושר (נדרש PROFESSIONAL_AUDIT_ALLOW_PAID=1).",
    };
  }
  if (!professionalAuditModulePaidEnabled(input.moduleId)) {
    const envName =
      input.moduleId === "google_visibility"
        ? "PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID"
        : input.moduleId === "ai_visibility"
          ? "PROFESSIONAL_AUDIT_MODULE_AI_VISIBILITY_PAID"
          : "PROFESSIONAL_AUDIT_MODULE_*_PAID";
    return {
      ok: false,
      reason: "module_not_enabled",
      messageHe: `מודול זה לא מאושר להפעלה בתשלום (${envName}=1).`,
    };
  }

  if (input.moduleId === "google_visibility" && input.auditInput) {
    const settings = normalizeGoogleVisibilitySettings({
      ...(input.auditInput.googleVisibility ?? {}),
      approvedKeywords: input.auditInput.googleVisibility?.approvedKeywords ?? [],
      market: input.auditInput.market,
      locationLabelFromForm: input.auditInput.locationLabel,
    });
    const violations = violationsForGoogleVisibilityActivation(settings);
    if (violations.length > 0) {
      return {
        ok: false,
        reason: "activation_limits",
        messageHe: violations.map(hebrewMessageForActivationViolation).join(" "),
      };
    }
  }

  const store = professionalBudgetStore();
  if (store === "memory" || store === "off") {
    return { ok: false, reason: "budget_store_invalid", messageHe: hebrewForBudgetReason("budget_store_invalid") };
  }

  if (!input.skipProviderBalanceCheck) {
    const pre = await professionalProviderPreflight({ estimatedMaxUsd: input.estimatedUsd });
    if (!pre.ok) {
      return { ok: false, reason: "provider_preflight_failed", messageHe: pre.messageHe };
    }
  }

  const budget = await assertProfessionalBudgetForPaidModule(input.checkId, input.estimatedUsd);
  if (!budget.ok) {
    const reason: PaidProviderBlockReason =
      budget.code === "budget_unavailable"
        ? "budget_unavailable"
        : budget.code === "monthly_cap"
          ? "monthly_cap"
          : budget.code === "per_run_cap"
            ? "per_run_cap"
            : "daily_cap";
    return { ok: false, reason, messageHe: hebrewForBudgetReason(reason) };
  }
  return { ok: true };
}