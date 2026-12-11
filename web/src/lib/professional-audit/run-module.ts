import {
  professionalAuditLiveFreeModulesEnabled,
  professionalAuditGoogleVisibilityFixtureAllowed,
  professionalAuditMockMode,
  professionalAuditPaidProvidersAllowed,
} from "./budget-config";
import {
  runTechnicalSeoLive,
  runPageSpeedLive,
  runTrackingTagsLive,
  runLeadReadinessLive,
  unavailablePaidModule,
  type PageSpeedModuleOptions,
} from "./live-runners";
import { estimateGoogleVisibilityCost } from "./google-visibility-estimate";
import { normalizeGoogleVisibilitySettings } from "./google-visibility-config";
import { runGoogleVisibilityModule } from "./professional-google-visibility-run";
import { moduleAvailability } from "./module-registry";
import type { ProfessionalAuditInput, ProfessionalAuditModuleId, ProfessionalModuleResult } from "./types";

export type RunModuleContext = {
  checkId?: string;
  pagespeed?: PageSpeedModuleOptions;
};

export async function runProfessionalModuleLive(
  moduleId: ProfessionalAuditModuleId,
  input: ProfessionalAuditInput,
  ctx: RunModuleContext = {},
): Promise<ProfessionalModuleResult> {
  const availability = moduleAvailability(moduleId);

  if (moduleId === "ai_visibility") {
    const { assertPaidProviderInvocationAllowed } = await import("./paid-provider-guard");
    const gate = await assertPaidProviderInvocationAllowed({
      checkId: ctx.checkId ?? "00000000-0000-0000-0000-000000000000",
      estimatedUsd: 0.25,
    });
    if (!gate.ok) {
      const msg =
        gate.reason === "mock_mode"
          ? "מצב Mock — אין קריאות ספק"
          : gate.reason === "paid_not_allowed"
            ? "ספק בתשלום לא מאושר (PROFESSIONAL_AUDIT_ALLOW_PAID)"
            : gate.reason === "budget_store_invalid"
              ? "תקציב מקצועי לא מחובר ל-Supabase"
              : "תקציב מקצועי חסום או לא זמין";
      return {
        ...unavailablePaidModule(moduleId, msg),
        status: "blocked_by_budget",
        dataSourceLabel: "blocked_by_budget",
        errorCode: gate.reason,
      };
    }
    return unavailablePaidModule(moduleId, "ספק בתשלום — מנוע לא מופעל עדיין (B3-2)");
  }

  if (moduleId === "google_visibility") {
    const checkId = ctx.checkId ?? "00000000-0000-0000-0000-000000000000";
    if (professionalAuditMockMode() || professionalAuditGoogleVisibilityFixtureAllowed()) {
      return runGoogleVisibilityModule(input, checkId);
    }
    const settings = normalizeGoogleVisibilitySettings({
      ...(input.googleVisibility ?? {}),
      approvedKeywords: input.googleVisibility?.approvedKeywords ?? [],
      market: input.market,
      locationLabelFromForm: input.locationLabel,
    });
    const cost = estimateGoogleVisibilityCost(settings);
    const { assertPaidProviderInvocationAllowed } = await import("./paid-provider-guard");
    const gate = await assertPaidProviderInvocationAllowed({
      checkId,
      estimatedUsd: cost.totalUsdMax,
    });
    if (!gate.ok) {
      const msg =
        gate.reason === "mock_mode"
          ? "מצב Mock — אין קריאות ספק"
          : gate.reason === "paid_not_allowed"
            ? "ספק בתשלום לא מאושר (PROFESSIONAL_AUDIT_ALLOW_PAID)"
            : gate.reason === "budget_store_invalid"
              ? "תקציב מקצועי לא מחובר ל-Supabase"
              : "תקציב מקצועי חסום או לא זמין";
      return {
        ...unavailablePaidModule(moduleId, msg),
        status: "blocked_by_budget",
        dataSourceLabel: "blocked_by_budget",
        errorCode: gate.reason,
      };
    }
  }

  if (availability === "blocked_provider") {
    return {
      moduleId,
      status: "failed",
      provider: "—",
      dataSourceLabel: "unavailable",
      checkedAt: new Date().toISOString(),
      summary: "מודול לא זמין בסביבה זו",
      limitations: [],
      payload: {},
      errorCode: "blocked_provider",
    };
  }

  if (!professionalAuditLiveFreeModulesEnabled() && availability === "mock_only") {
    return {
      moduleId,
      status: "skipped",
      provider: "—",
      dataSourceLabel: "unavailable",
      checkedAt: new Date().toISOString(),
      summary: "הרצה חיה כבויה (הגדר PROFESSIONAL_AUDIT_LIVE_FREE_MODULES=1)",
      limitations: [],
      payload: {},
      errorCode: "live_disabled",
    };
  }

  switch (moduleId) {
    case "technical_seo":
      return runTechnicalSeoLive(input);
    case "pagespeed":
      return runPageSpeedLive(input, ctx.pagespeed ?? { strategies: ["mobile"] });
    case "tracking_tags":
      return runTrackingTagsLive(input);
    case "lead_readiness":
      return runLeadReadinessLive(input);
    case "google_visibility":
      return runGoogleVisibilityModule(input, ctx.checkId ?? "00000000-0000-0000-0000-000000000000");
    default: {
      const never: never = moduleId;
      return {
        moduleId: never,
        status: "failed",
        provider: "—",
        dataSourceLabel: "unavailable",
        checkedAt: new Date().toISOString(),
        summary: "מודול לא נתמך",
        limitations: [],
        payload: {},
        errorCode: "unknown_module",
      };
    }
  }
}