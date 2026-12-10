import { professionalAuditLiveFreeModulesEnabled, professionalAuditPaidProvidersAllowed } from "./budget-config";
import {
  runTechnicalSeoLive,
  runPageSpeedLive,
  runTrackingTagsLive,
  runLeadReadinessLive,
  unavailablePaidModule,
  type PageSpeedModuleOptions,
} from "./live-runners";
import { moduleAvailability } from "./module-registry";
import type { ProfessionalAuditInput, ProfessionalAuditModuleId, ProfessionalModuleResult } from "./types";

export type RunModuleContext = {
  pagespeed?: PageSpeedModuleOptions;
};

export async function runProfessionalModuleLive(
  moduleId: ProfessionalAuditModuleId,
  input: ProfessionalAuditInput,
  ctx: RunModuleContext = {},
): Promise<ProfessionalModuleResult> {
  const availability = moduleAvailability(moduleId);

  if (moduleId === "google_visibility" || moduleId === "ai_visibility") {
    if (!professionalAuditPaidProvidersAllowed()) {
      return unavailablePaidModule(
        moduleId,
        moduleId === "google_visibility"
          ? "נראות בגוגל — ספק בתשלום לא מאושר"
          : "נראות AI — ספק בתשלום לא מאושר",
      );
    }
    return unavailablePaidModule(moduleId, "ספק בתשלום — לא מופעל ב-Phase B2.1");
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