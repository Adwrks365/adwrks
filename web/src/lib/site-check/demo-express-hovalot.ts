import type { BusinessProfile } from "@/lib/business-visibility/types";
import type { SiteCheckLocale, SiteCheckReport, SuggestedSearchPhrase } from "./types";
import { buildSiteCheckReport } from "./report";
import type { ScannedPage } from "./types";
import type { AnalyzablePage } from "./findings";
import { parsePageHtml } from "./parse-page";
import { inferBusinessProfile } from "@/lib/business-visibility/infer-profile";
import { buildVisibilityPhrases } from "./build-visibility-phrases";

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
  const scenario = siteCheckDemoScenario();
  return (scenario === "express_hovalot" || scenario === "express_live") && isExpressHovalotDemoUrl(url);
}

const LIVE_TITLE = "הובלות בירושלים – אקספרס הובלות לדירות";

/** Main menu shaped like a real moving-company site: services mixed with page-type and article links. */
const LIVE_NAV: { path: string; text: string }[] = [
  { path: "", text: "דף הבית" },
  { path: "אודות/", text: "אודות" },
  { path: "הובלת-דירה/", text: "הובלת דירות" },
  { path: "הובלות-משרדים/", text: "הובלות משרדים" },
  { path: "הובלות-קטנות/", text: "הובלות קטנות" },
  { path: "אריזה-ואחסון/", text: "שירותי אריזה ואחסון" },
  { path: "הובלות-תל-אביב/", text: "הובלות בתל אביב" },
  { path: "בלוג/מחירי-הובלות-2025/", text: "מחירי הובלות 2025 – כל מה שצריך לדעת" },
  { path: "המלצות/", text: "המלצות" },
  { path: "צור-קשר/", text: "צור קשר" },
];

function liveHtml(input: { title: string; h1: string; body: string; siteName?: boolean; homeUrl?: string }): string {
  const nav = input.homeUrl
    ? `<nav>${LIVE_NAV.map((l) => `<a href="${input.homeUrl}${l.path}">${l.text}</a>`).join("")}</nav>`
    : "";
  return `<!doctype html><html lang="he" dir="rtl"><head><title>${input.title}</title>${
    input.siteName ? `<meta property="og:site_name" content="${LIVE_TITLE}">` : ""
  }<meta name="description" content="${input.body.slice(0, 140)}"></head><body>${nav}<h1>${input.h1}</h1><p>${input.body}</p></body></html>`;
}

/**
 * Live-report regression (SITE_CHECK_DEMO_SCENARIO=express_live): synthetic pages shaped like the
 * real site — SEO title as og:site_name, an outbound "from the city" page — run through the real
 * profile inference and phrase builder.
 */
function buildExpressLiveDemoReport(input: { locale: SiteCheckLocale; inputUrl: string; homeUrl: string }): SiteCheckReport {
  const homeUrl = input.homeUrl;
  const filler =
    "אנחנו מבצעים הובלות דירה, הובלות קטנות ופירוק והרכבת רהיטים בירושלים והסביבה. צוות מקצועי, ביטוח תכולה ותיאום מראש. " +
    "התקשרו לקבלת הצעת מחיר להובלה בירושלים.";
  const specs = [
    { url: homeUrl, title: LIVE_TITLE, h1: LIVE_TITLE, role: "home" as const, siteName: true },
    { url: `${homeUrl}הובלות-מירושלים/`, title: "הובלות מירושלים לכל הארץ | אקספרס הובלות לדירות", h1: "הובלות מירושלים", role: "inner" as const },
    { url: `${homeUrl}הובלות-קטנות/`, title: "הובלות קטנות בירושלים | אקספרס הובלות לדירות", h1: "הובלות קטנות בירושלים", role: "inner" as const },
    { url: `${homeUrl}הובלת-דירה/`, title: "הובלת דירה בירושלים | אקספרס הובלות לדירות", h1: "הובלת דירה בירושלים", role: "inner" as const },
  ];
  const pageHtml = new Map<string, string>();
  const analyzable: AnalyzablePage[] = specs.map((s) => {
    const html = liveHtml({ title: s.title, h1: s.h1, body: filler, siteName: s.siteName, homeUrl: s.role === "home" ? homeUrl : undefined });
    pageHtml.set(s.url, html);
    return {
      url: s.url,
      label: s.role === "home" ? "דף הבית" : s.h1,
      role: s.role,
      parsed: parsePageHtml(html, s.url),
      headerRobots: "",
      truncated: false,
      readable: true,
      intent: { contact: false, service: s.role === "inner", pricing: false },
      isEntry: s.role === "home",
    } satisfies AnalyzablePage;
  });
  const businessProfile = inferBusinessProfile({
    locale: input.locale,
    siteKind: "service",
    domain: EXPRESS_HOVALOT_DEMO_HOST,
    homeUrl,
    pages: analyzable,
    pageHtml,
  });
  const suggestedSearchPhrases = businessProfile
    ? buildVisibilityPhrases({ pages: analyzable, siteKind: "service", locale: input.locale, profile: businessProfile })
    : EXPRESS_HOVALOT_PHRASES;
  return buildSiteCheckReport({
    locale: input.locale,
    inputUrl: input.inputUrl,
    homeIsRoot: true,
    homeUrl,
    pages: analyzable.map((p) => ({ url: p.url, label: p.label, role: p.role, status: "ok" as const })),
    failedUrls: [],
    thinCount: 0,
    nothingReadable: false,
    findings: [],
    businessInsights: [],
    siteKind: "service",
    pageTypeSummary: input.locale === "en" ? "Service site (demo)" : "אתר שירות (דמו)",
    storeSnapshot: null,
    suggestedSearchPhrases,
    analyzable,
    partialScan: false,
    contentPlanned: analyzable.length,
    contentScanned: analyzable.length,
    brokenLinksVerified: 0,
    linkProbesRun: 0,
    linksVerifiedOk: 0,
    imageProbesRun: 0,
    brokenImagesCount: 0,
    imageProbeStats: { imagesProbed: 0, pagesWithImages: 0, loadedOk: 0, broken: 0, unverified: 0 },
    durationMs: 120,
    businessProfile,
  });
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
  if (siteCheckDemoScenario() === "express_live") {
    return buildExpressLiveDemoReport({ ...input, homeUrl });
  }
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