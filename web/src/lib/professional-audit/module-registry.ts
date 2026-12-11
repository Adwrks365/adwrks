import { estimateGoogleVisibilityCost } from "./google-visibility-estimate";
import { normalizeGoogleVisibilitySettings } from "./google-visibility-config";
import type {
  ProfessionalAuditInput,
  ProfessionalAuditModuleId,
  ProfessionalModuleAvailability,
  ProfessionalModuleEstimate,
} from "./types";
import {
  professionalAuditLiveFreeModulesEnabled,
  professionalAuditPaidProvidersAllowed,
} from "./budget-config";
import { professionalAuditModulePaidEnabled } from "./module-paid-activation";

export type ModuleDefinition = {
  moduleId: ProfessionalAuditModuleId;
  version: string;
  displayNameHe: string;
  descriptionHe: string;
  dataKind: string;
  provider: string;
  timeoutMs: number;
  cachePolicy: string;
  permission: "admin";
  phase: "b2" | "b3" | "b4" | "b5";
  reuseEngine: string;
};

const DEFINITIONS: ModuleDefinition[] = [
  {
    moduleId: "technical_seo",
    version: "1",
    displayNameHe: "SEO טכני",
    descriptionHe: "סריקת אתר, סטטוסים, מטא, H1, canonical, robots, sitemap, JSON-LD.",
    dataKind: "crawl + HTML",
    provider: "ADWRKS site-check",
    timeoutMs: 45_000,
    cachePolicy: "per-url-day-internal",
    permission: "admin",
    phase: "b2",
    reuseEngine: "lib/site-check/run-scan",
  },
  {
    moduleId: "pagespeed",
    version: "1",
    displayNameHe: "ביצועים ומהירות",
    descriptionHe: "PageSpeed Insights — mobile/desktop לפי מכסה.",
    dataKind: "Lighthouse + field data",
    provider: "Google PSI",
    timeoutMs: 60_000,
    cachePolicy: "psi-route-cache",
    permission: "admin",
    phase: "b2",
    reuseEngine: "api/pagespeed",
  },
  {
    moduleId: "google_visibility",
    version: "1",
    displayNameHe: "נראות בגוגל",
    descriptionHe: "SERP אורגני + AI Overview (DataForSEO).",
    dataKind: "SERP tasks",
    provider: "DataForSEO",
    timeoutMs: 120_000,
    cachePolicy: "visibility_cache",
    permission: "admin",
    phase: "b3",
    reuseEngine: "search-visibility/dataforseo-live-task (organic only)",
  },
  {
    moduleId: "ai_visibility",
    version: "1",
    displayNameHe: "נראות במנועי AI",
    descriptionHe: "דגימת תשובות OpenAI + אזכורים (לא דירוג ChatGPT).",
    dataKind: "model samples",
    provider: "OpenAI + visibility engine",
    timeoutMs: 120_000,
    cachePolicy: "visibility_cache",
    permission: "admin",
    phase: "b2",
    reuseEngine: "business-visibility/run-model-answer",
  },
  {
    moduleId: "tracking_tags",
    version: "1",
    displayNameHe: "תגי מדידה",
    descriptionHe: "זיהוי GA4/GTM/Ads וכו׳ — לא אימות המרות.",
    dataKind: "HTML/JS signatures",
    provider: "ADWRKS tracking-tags",
    timeoutMs: 30_000,
    cachePolicy: "public_scan_cache",
    permission: "admin",
    phase: "b2",
    reuseEngine: "lib/tracking-tags/detect",
  },
  {
    moduleId: "lead_readiness",
    version: "1",
    displayNameHe: "מוכנות לקבלת פניות",
    descriptionHe: "טפסים, טלפון, WhatsApp, CTA — ללא שליחת טפסים.",
    dataKind: "HTML heuristics",
    provider: "ADWRKS site-check + wave2",
    timeoutMs: 30_000,
    cachePolicy: "public_scan_cache",
    permission: "admin",
    phase: "b2",
    reuseEngine: "site-check/contact-signals + public-scan lead_readiness",
  },
];

export function listModuleDefinitions(): ModuleDefinition[] {
  return DEFINITIONS;
}

export function getModuleDefinition(moduleId: ProfessionalAuditModuleId): ModuleDefinition | undefined {
  return DEFINITIONS.find((m) => m.moduleId === moduleId);
}

export function moduleAvailability(moduleId: ProfessionalAuditModuleId): ProfessionalModuleAvailability {
  switch (moduleId) {
    case "technical_seo":
    case "lead_readiness":
    case "tracking_tags":
      return professionalAuditLiveFreeModulesEnabled() ? "available" : "mock_only";
    case "pagespeed":
      if (!process.env.PAGESPEED_API_KEY?.trim()) return "provider_config_missing";
      return professionalAuditLiveFreeModulesEnabled() ? "available" : "mock_only";
    case "google_visibility":
      if (!professionalAuditPaidProvidersAllowed()) return "blocked_provider";
      return professionalAuditModulePaidEnabled("google_visibility") ? "available" : "blocked_provider";
    case "ai_visibility":
      if (!professionalAuditPaidProvidersAllowed()) return "blocked_provider";
      return professionalAuditModulePaidEnabled("ai_visibility") ? "available" : "blocked_provider";
    default:
      return "coming_soon";
  }
}

const COST_HINTS: Record<
  ProfessionalAuditModuleId,
  { min: number; typical: number; max: number; ops: number; provider: string }
> = {
  technical_seo: { min: 0, typical: 0, max: 0, ops: 1, provider: "ADWRKS" },
  pagespeed: { min: 0, typical: 0, max: 0, ops: 1, provider: "Google PSI" },
  tracking_tags: { min: 0, typical: 0, max: 0, ops: 1, provider: "ADWRKS" },
  lead_readiness: { min: 0, typical: 0, max: 0, ops: 1, provider: "ADWRKS" },
  google_visibility: { min: 0.005, typical: 0.02, max: 0.08, ops: 4, provider: "DataForSEO" },
  ai_visibility: { min: 0.01, typical: 0.04, max: 0.12, ops: 4, provider: "OpenAI" },
};

export function estimateModule(
  moduleId: ProfessionalAuditModuleId,
  input?: Pick<ProfessionalAuditInput, "googleVisibility" | "market" | "locationLabel">,
): ProfessionalModuleEstimate {
  const def = getModuleDefinition(moduleId);
  const hint = COST_HINTS[moduleId];
  const availability = moduleAvailability(moduleId);

  let costUsdMin = hint.min;
  let costUsdTypical = hint.typical;
  let costUsdMax = hint.max;
  let operationsEstimate = hint.ops;

  if (moduleId === "google_visibility" && input?.googleVisibility?.approvedKeywords?.length) {
    const settings = normalizeGoogleVisibilitySettings({
      ...input.googleVisibility,
      market: input.market ?? { countryCode: "IL", language: "he" },
      locationLabelFromForm: input.locationLabel,
    });
    const c = estimateGoogleVisibilityCost(settings);
    costUsdTypical = c.totalUsdTypical;
    costUsdMax = c.totalUsdMax;
    costUsdMin = Number((c.perTaskUsdTypical * Math.max(1, c.tasks)).toFixed(6));
    operationsEstimate = c.tasks;
  }

  return {
    moduleId,
    provider: hint.provider,
    operationsEstimate,
    costUsdMin,
    costUsdTypical,
    costUsdMax,
    cacheEligible: moduleId !== "ai_visibility",
    availability,
    note:
      availability === "provider_config_missing"
        ? "PageSpeed Insights — חינם בכפוף למכסה, אך נדרש מפתח API בסביבה."
        : availability === "blocked_provider"
          ? moduleId === "google_visibility" || moduleId === "ai_visibility"
            ? "מודול בתשלום חסום — נדרשים ALLOW_PAID ואישור מודול בשרת (ברירת מחדל: כבוי)."
            : "ספק בתשלום אינו מאושר."
          : availability === "mock_only"
            ? "מצב פיתוח: תוצאות מסומנות כ-mock."
            : def?.descriptionHe,
  };
}