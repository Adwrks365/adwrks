import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { SiteCheckReport } from "@/lib/site-check/types";
import type { BusinessProfile, BusinessVisibilityLocale, BusinessVisibilityReport, PublicProfileFinding } from "./types";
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

/** Enrich mock QA report with presence + SERP disclosure patterns (no live API). */
function enrichQaPresenceDemo(report: BusinessVisibilityReport, locale: BusinessVisibilityLocale): BusinessVisibilityReport {
  const linked: PublicProfileFinding = {
    platform: "Instagram",
    url: "https://www.instagram.com/demo.spa/",
    status: "needs_verification",
    presenceKind: "business_profile",
    sourceType: locale === "en" ? "outbound from site" : "קישור יוצא מהאתר",
    evidence: "",
  };
  const verified: PublicProfileFinding = {
    platform: "Google Maps",
    url: "https://maps.app.goo.gl/demo-listing",
    status: "verified",
    presenceKind: "mention",
    evidence: "",
  };
  const possible: PublicProfileFinding = {
    platform: "Facebook",
    url: "https://www.facebook.com/demo.spa.page",
    status: "needs_verification",
    presenceKind: "unverified_match",
    evidence: "",
  };
  const organicSamplingNote =
    locale === "en"
      ? "Searched from Jerusalem, Israel · Hebrew · mobile · demo time. We checked 20 organic results per phrase in this run. Results reflect when and where this check ran. Rankings can change by location, device, and time."
      : "חיפוש מירושלים, ישראל · עברית · נייד · מועד דמו. בבדיקה זו נבדקו 20 תוצאות אורגניות בפועל לכל ביטוי. התוצאות משקפות את מועד הבדיקה ואת מיקום החיפוש שנבחר. דירוגים עשויים להשתנות בהתאם למיקום, למכשיר ולמועד החיפוש.";
  return {
    ...report,
    profiles: [linked, verified, ...report.profiles.filter((p) => p.platform !== "Instagram")],
    possibleProfileMatches: [possible],
    profilePresenceCounts: {
      linkedFromSite: 1,
      verifiedPublicMentions: 1,
      possibleMatches: 1,
      externalWebMentions: 1,
    },
    externalWebMentions: [
      {
        platform: locale === "en" ? "Web mention" : "אזכור ברשת",
        url: "https://news.example.co.il/article/demo-moving",
        status: "verified",
        presenceKind: "mention",
        sourceType: "Web",
        resultTitle: locale === "en" ? "Recommended movers in Jerusalem" : "חברות הובלות מומלצות בירושלים",
        evidence: "",
      },
    ],
    publicProfileSearchCompleted: true,
    publicProfileSearchPartial: false,
    domainAuthority: report.domainAuthority
      ? {
          ...report.domainAuthority,
          available: false,
          note:
            locale === "en"
              ? "Authority and inbound-link metrics are not included in this check."
              : "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.",
        }
      : report.domainAuthority,
    googleSearch: report.googleSearch
      ? { ...report.googleSearch, organicSamplingNote }
      : report.googleSearch,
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
  const report = await runBusinessVisibilitySuite({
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
  return enrichQaPresenceDemo(report, locale);
}