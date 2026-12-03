import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { SiteCheckReport } from "@/lib/site-check/types";
import type { BusinessProfile, BusinessVisibilityLocale } from "./types";
import { runBusinessVisibilitySuite } from "./run-suite";

function qaSiteReport(profile: BusinessProfile): SiteCheckReport {
  return {
    ok: true,
    businessProfile: profile,
    inputUrl: profile.homeUrl,
    inputLabel: profile.domain,
    homeUrl: profile.homeUrl,
    scopeLine: "QA fixture",
    checksLine: "QA fixture",
    topicSummaries: [],
    auditScore: { score: 82, metrics: [] },
    imageProbeStats: { imagesProbed: 0, pagesWithImages: 0, loadedOk: 0, broken: 0, unverified: 0 },
    siteKind: "service",
    pageTypeSummary: "",
    businessInsights: [],
    storeSnapshot: null,
    suggestedSearchPhrases: [],
    metrics: { contentScanned: 3, contentPlanned: 3, findingsCount: 0, brokenLinksVerified: 0 },
    partialScan: false,
    partialHeadline: null,
    pagesPlanned: 3,
    pagesScanned: 3,
    durationMs: 1200,
    pages: [],
    partialNote: null,
    findings: [],
    clearTitle: null,
    positiveObservations: [],
    clearNote: null,
    limitNote: "",
    leadNote: "QA fixture",
  };
}

function qaProfile(locale: BusinessVisibilityLocale): BusinessProfile {
  if (locale === "en") {
    return {
      homeUrl: "https://express-hovalot.co.il/",
      businessName: "Express Moving",
      domain: "express-hovalot.co.il",
      businessModel: "local",
      offerings: ["Apartment moving", "Small loads"],
      serviceAreas: ["Jerusalem"],
      audience: null,
      siteLanguages: ["he", "en"],
      targetMarket: { countryCode: "IL", countryLabel: "Israel", searchLanguage: "en", label: "Israel" },
      alternateMarkets: [],
      needsMarketConfirmation: false,
      marketQuestion: null,
      confidence: "medium",
      evidence: [],
    };
  }
  return {
    homeUrl: "https://express-hovalot.co.il/",
    businessName: "אקספרס הובלות לדירות",
    domain: "express-hovalot.co.il",
    businessModel: "local",
    offerings: ["הובלות דירה", "הובלות קטנות"],
    serviceAreas: ["ירושלים"],
    audience: null,
    siteLanguages: ["he"],
    targetMarket: { countryCode: "IL", countryLabel: "ישראל", searchLanguage: "he", label: "ישראל" },
    alternateMarkets: [],
    needsMarketConfirmation: false,
    marketQuestion: null,
    confidence: "medium",
    evidence: [],
  };
}

/** Full mock visibility report for QA screenshots (no paid APIs). */
export async function buildVisibilityQaReport(locale: BusinessVisibilityLocale) {
  const domain = "express-hovalot.co.il";
  const home = `https://${domain}/`;
  const parsed = parsePageHtml(
    `<html><head><title>${locale === "en" ? "Express Moving" : "אקספרס הובלות"}</title></head><body><h1>שירותים</h1><a href="https://g.page/r/demo">Maps</a></body></html>`,
    home,
  );
  const page: AnalyzablePage = {
    url: home,
    label: "Home",
    role: "home",
    parsed,
    headerRobots: "",
    truncated: false,
    readable: true,
  };
  const profile = qaProfile(locale);
  process.env.BUSINESS_VISIBILITY_AI = "mock";
  process.env.SEARCH_VISIBILITY_PROVIDER = "mock";
  return runBusinessVisibilitySuite({
    locale,
    profile,
    siteReport: qaSiteReport(profile),
    pages: [page],
    pageHtml: new Map([[home, ""]]),
    googleQueries:
      locale === "en"
        ? ["moving company Jerusalem", "small moves Jerusalem"]
        : ["הובלות קטנות בירושלים", "הובלות דירה בירושלים"],
  });
}