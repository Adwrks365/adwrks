import type { BusinessProfile } from "@/lib/business-visibility/types";
import type { SiteCheckLocale, SiteCheckReport, SuggestedSearchPhrase } from "./types";
import { buildSiteCheckReport } from "./report";
import type { ScannedPage } from "./types";

export const EXPRESS_HOVALOT_DEMO_HOST = "express-hovalot.co.il";

export const EXPRESS_HOVALOT_PHRASES: SuggestedSearchPhrase[] = [
  { text: "הובלות בירושלים", source: "ביטוי מרכזי לקבלה (דמה)" },
  { text: "חברות הובלות מומלצות בירושלים", source: "כוונת השוואה (דמה)" },
  { text: "הובלות קטנות בירושלים", source: "שירות ספציפי (דמה)" },
];

export function isExpressHovalotDemoUrl(url: string): boolean {
  try {
    const host = new URL(url.startsWith("http") ? url : `https://${url}`).hostname
      .replace(/^www\./i, "")
      .toLowerCase();
    return host === EXPRESS_HOVALOT_DEMO_HOST;
  } catch {
    return false;
  }
}

export function siteCheckDemoScenario(): string | null {
  return process.env.SITE_CHECK_DEMO_SCENARIO?.trim() || null;
}

export function expressHovalotDemoEnabledForUrl(url: string): boolean {
  return siteCheckDemoScenario() === "express_hovalot" && isExpressHovalotDemoUrl(url);
}

function buildProfile(homeUrl: string): BusinessProfile {
  return {
    businessName: "אקספרס הובלות",
    domain: EXPRESS_HOVALOT_DEMO_HOST,
    homeUrl,
    businessModel: "local",
    offerings: ["הובלות", "הובלות דירה", "הובלות קטנות"],
    audience: "משפחות ועסקים בירושלים",
    siteLanguages: ["he"],
    serviceAreas: ["ירושלים"],
    targetMarket: {
      countryCode: "IL",
      countryLabel: "ישראל",
      searchLanguage: "he",
      label: "ישראל",
    },
    alternateMarkets: [],
    needsMarketConfirmation: false,
    marketQuestion: null,
    confidence: "high",
    verifyBusinessName: false,
    verifyServiceAreas: false,
    evidence: [
      { label: "דף הבית", pageUrl: homeUrl },
      { label: "כותרת: הובלות בירושלים – אקספרס הובלות", pageUrl: homeUrl },
    ],
  };
}

/** Deterministic scan report for local QA only (SITE_CHECK_DEMO_SCENARIO=express_hovalot). */
export function buildExpressHovalotDemoReport(input: {
  locale: SiteCheckLocale;
  inputUrl: string;
  homeUrl: string;
}): SiteCheckReport {
  const homeUrl = input.homeUrl.endsWith("/") ? input.homeUrl : `${input.homeUrl}/`;
  const pages: ScannedPage[] = [
    { url: homeUrl, label: "דף הבית", role: "home", status: "ok" },
    {
      url: `${homeUrl}הובלות-ירושלים/`,
      label: "הובלות בירושלים",
      role: "inner",
      status: "ok",
    },
  ];

  const profile = buildProfile(homeUrl);

  return buildSiteCheckReport({
    locale: input.locale,
    inputUrl: input.inputUrl,
    homeIsRoot: true,
    homeUrl,
    pages,
    failedUrls: [],
    thinCount: 0,
    nothingReadable: false,
    findings: [],
    businessInsights: [
      {
        headline:
          input.locale === "en"
            ? "Demo: Express Hovalot — Jerusalem moving company"
            : "דמו: אקספרס הובלות — חברת הובלות בירושלים",
        detail: input.locale === "en" ? "Mock scan for acceptance QA" : "סריקת דמה לבדיקת קבלה",
        recommendedStep:
          input.locale === "en"
            ? "Continue with phrase confirmation"
            : "המשיכו לאישור הביטויים",
        why: input.locale === "en" ? "Demo data" : "נתוני דמה",
        pointFix: false,
      },
    ],
    siteKind: "service",
    pageTypeSummary: input.locale === "en" ? "Service site (demo)" : "אתר שירות (דמו)",
    storeSnapshot: null,
    suggestedSearchPhrases: EXPRESS_HOVALOT_PHRASES,
    analyzable: [],
    partialScan: false,
    contentPlanned: 2,
    contentScanned: 2,
    brokenLinksVerified: 0,
    linkProbesRun: 0,
    linksVerifiedOk: 0,
    imageProbesRun: 0,
    brokenImagesCount: 0,
    imageProbeStats: {
      imagesProbed: 0,
      pagesWithImages: 0,
      loadedOk: 0,
      broken: 0,
      unverified: 0,
    },
    durationMs: 120,
    businessProfile: profile,
  });
}