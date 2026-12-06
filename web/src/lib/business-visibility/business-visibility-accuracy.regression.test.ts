import assert from "node:assert/strict";
import { after, describe, it } from "node:test";
import { classifyAnswerSignals } from "./ai-answer-classify";
import { businessMentionAliases, textMentionsBusiness } from "./mention-aliases";
import { isPricingOrGenericHeading } from "./content-offerings";
import { isServiceCandidate } from "./service-candidates";
import { buildAiQueries, brandRecognitionPlace, webSearchUserLocation } from "./build-ai-queries";
import { buildReportEmailSnapshot } from "./report-email-snapshot";
import { buildVisibilityRecommendations, pageTitleIndexFromScannedPages } from "./report-summary";
import { runBusinessVisibilitySuite } from "./run-suite";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { BusinessProfile, BusinessVisibilityReport } from "./types";
import type { SiteCheckReport } from "@/lib/site-check/types";

const SOV_PROFILE: BusinessProfile = {
  businessName: "SOV BEAUTY SPA",
  domain: "sov-spa.co.il",
  homeUrl: "https://sov-spa.co.il/",
  businessModel: "local",
  offerings: ["עיסוי ראש יפני", "עיסוי ראש עם מים"],
  audience: null,
  siteLanguages: ["he"],
  serviceAreas: ["רמת גן"],
  physicalLocation: "רמת גן",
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
  evidence: [],
};

describe("AI mention false positives (SOV SPA)", () => {
  const competitorAnswer = `למי שמחפש ספא באזור מומלצים:
1. Yam Spa ברמת גן
2. Head Spa Eilat
3. ספאים מקומיים נוספים.`;

  it("does not treat competitor-only spa list as SOV mention", () => {
    const aliases = businessMentionAliases(SOV_PROFILE.businessName, SOV_PROFILE.domain);
    assert.equal(textMentionsBusiness(competitorAnswer, aliases), false);
    const signals = classifyAnswerSignals({
      text: competitorAnswer,
      domain: SOV_PROFILE.domain,
      businessName: SOV_PROFILE.businessName,
      kind: "brand_recognition",
      locale: "he",
      officialSiteCited: false,
      apiCitations: [],
      expectedCountryLabel: "ישראל",
    });
    assert.equal(signals.businessMentioned, false);
    assert.equal(signals.mentionEvidence, null);
  });
});

describe("service / offering extraction noise", () => {
  it("rejects wellness marketing headings", () => {
    assert.equal(isPricingOrGenericHeading("הרווחה וחוויית הפינוק"), true);
    assert.equal(isServiceCandidate("הרווחה וחוויית הפינוק"), false);
  });
});

describe("geo-aligned AI queries", () => {
  it("uses Ramat Gan in brand question for local SOV without leaking domain", () => {
    const queries = buildAiQueries(SOV_PROFILE, "he");
    const brand = queries.find((q) => q.kind === "brand_recognition");
    assert.ok(brand?.query.includes("רמת גן"));
    assert.ok(brand?.query.includes("SOV BEAUTY SPA"));
    assert.ok(!brand?.query.includes("sov-spa.co.il"));
    assert.equal(brandRecognitionPlace(SOV_PROFILE), "רמת גן");
  });

  it("uses user-confirmed search city in OpenAI web location", () => {
    const loc = webSearchUserLocation(SOV_PROFILE, { granularity: "city", locationCode: 1008004, cityLabel: "רמת גן" });
    assert.equal(loc.city, "רמת גן");
    assert.equal(loc.country, "IL");
  });

  it("does not pin nationwide services to office city", () => {
    const adwrks: BusinessProfile = {
      ...SOV_PROFILE,
      businessName: "Adwrks 365",
      domain: "adwrks.co.il",
      businessModel: "services",
      serviceAreas: ["ישראל"],
      physicalLocation: "כרמיאל",
    };
    assert.equal(brandRecognitionPlace(adwrks), "ישראל");
  });
});

function minimalSiteReport(profile: BusinessProfile): SiteCheckReport {
  return {
    ok: true,
    businessProfile: profile,
    inputUrl: profile.homeUrl,
    inputLabel: profile.domain,
    homeUrl: profile.homeUrl,
    scopeLine: "test",
    checksLine: "test",
    topicSummaries: [],
    auditScore: { score: 80, metrics: [] },
    imageProbeStats: { imagesProbed: 0, pagesWithImages: 0, loadedOk: 0, broken: 0, unverified: 0 },
    siteKind: "service",
    pageTypeSummary: "",
    businessInsights: [],
    storeSnapshot: null,
    suggestedSearchPhrases: [],
    metrics: { contentScanned: 2, contentPlanned: 2, findingsCount: 0, brokenLinksVerified: 0 },
    partialScan: false,
    partialHeadline: null,
    pagesPlanned: 2,
    pagesScanned: 2,
    durationMs: 100,
    pages: [],
    partialNote: null,
    findings: [],
    clearTitle: null,
    positiveObservations: [],
    clearNote: null,
    limitNote: "",
    leadNote: "",
  };
}

function sovMockReport(): BusinessVisibilityReport {
  const competitorAnswer = `למי שמחפש ספא באזור מומלצים:
1. Yam Spa ברמת גן
2. Head Spa Eilat
3. ספאים מקומיים נוספים.`;
  const signals = classifyAnswerSignals({
    text: competitorAnswer,
    domain: SOV_PROFILE.domain,
    businessName: SOV_PROFILE.businessName,
    kind: "brand_recognition",
    locale: "he",
    officialSiteCited: false,
    apiCitations: [],
    expectedCountryLabel: "ישראל",
  });
  return {
    ok: true,
    checkId: "test-sov",
    partial: false,
    isDemoData: true,
    profile: SOV_PROFILE,
    aiDiscovery: { answersReceived: 2, mentionCount: 0, siteCitedCount: 0, headline: "העסק לא הוזכר", detail: "" },
    aiBrand: { checked: true, recognized: false, accurateDescription: null, headline: "לא ניתן היה לאמת", detail: signals.verdictReason },
    aiQueries: [
      {
        id: "q1",
        kind: "discovery_problem",
        query: "כמה עולה עיסוי ראש ב רמת גן?",
        provider: "openai",
        checkedAt: new Date().toISOString(),
        verdict: "competitor_cited",
        businessMentioned: false,
        officialSiteCited: false,
        summary: competitorAnswer,
        citations: [],
        webSearchCompleted: true,
        verdictReason: signals.verdictReason,
        mentionEvidence: null,
      },
      {
        id: "q3",
        kind: "brand_recognition",
        query: 'מה העסק "SOV BEAUTY SPA" מציע, באילו אזורים ב רמת גן הוא פועל ולמי השירות מתאים?',
        provider: "openai",
        checkedAt: new Date().toISOString(),
        verdict: "competitor_cited",
        businessMentioned: false,
        officialSiteCited: false,
        summary: competitorAnswer,
        citations: [],
        webSearchCompleted: true,
        verdictReason: signals.verdictReason,
        mentionEvidence: signals.mentionEvidence,
      },
    ],
    googleSearch: null,
    googlePhrasesChecked: [],
    visibilityUsage: null,
    profiles: [],
    possibleProfileMatches: [],
    externalWebMentions: [
      {
        platform: "אזכור ברשת",
        url: "https://example.co.il/spa-ramat-gan",
        status: "verified",
        presenceKind: "mention",
        sourceType: "Web",
        resultTitle: "ספאים מומלצים ברמת גן",
        evidence: "",
      },
    ],
    profilePresenceCounts: { linkedFromSite: 0, verifiedPublicMentions: 0, possibleMatches: 0, externalWebMentions: 1 },
    profilesCoverageNote: "",
    publicProfileSearchCompleted: true,
    publicProfileSearchPartial: false,
    domainAuthority: null,
    nameConfusionNote: null,
    richResults: [],
    opportunities: [],
    primaryInsight: { headline: "test", detail: "" },
    recommendations: [
      {
        title: "לאמת דירוג",
        priority: "high",
        saw: "ממצא",
        action: "פעולה",
        where: "עמוד שירות — עיסוי ראש",
        pageUrl: "https://sov-spa.co.il/services/",
      },
    ],
    leadAppendix: "",
    leadContextToken: null,
    technicalPagesLine: "",
    emailSnapshot: null,
    emailToken: null,
  };
}

describe("SOV full scenario — UI/email parity (mock)", () => {
  it("email snapshot matches external web mentions and SOV not mentioned", () => {
    const report = sovMockReport();
    const snap = buildReportEmailSnapshot(report, { healthScore: 80, locale: "he" });
    assert.equal(snap.externalWebMentions.length, 1);
    assert.equal(snap.externalWebMentions[0]?.title, "ספאים מומלצים ברמת גן");
    assert.equal(snap.openAi?.answers.find((a) => a.kind === "brand")?.status, "העסק לא הוזכר");
    assert.equal(snap.publicProfileSearchCompleted, true);
  });

  it("shows incomplete external check when public search did not run", () => {
    const report = sovMockReport();
    report.publicProfileSearchCompleted = false;
    report.externalWebMentions = [];
    report.profilePresenceCounts.externalWebMentions = 0;
    const snap = buildReportEmailSnapshot(report, { healthScore: 80, locale: "he" });
    assert.equal(snap.publicProfileSearchCompleted, false);
    assert.equal(snap.externalWebMentions.length, 0);
  });
});

describe("recommendations use scanned page titles", () => {
  it("prefers document title over URL slug", () => {
    const home = "https://shop.example.co.il/";
    const serviceUrl = "https://shop.example.co.il/%d7%a2%d7%99%d7%a1%d7%95%d7%99-%d7%a8%d7%90%d7%a9/";
    const pages: AnalyzablePage[] = [
      {
        url: serviceUrl,
        label: "x",
        role: "inner",
        parsed: parsePageHtml("<html><head><title>עיסוי ראש יפני</title></head><body></body></html>", serviceUrl),
        headerRobots: "",
        truncated: false,
        readable: true,
      },
    ];
    const index = pageTitleIndexFromScannedPages(pages);
    const label = buildVisibilityRecommendations({
      locale: "he",
      homeUrl: home,
      services: ["עיסוי"],
      area: "רמת גן",
      googleRows: [
        {
          query: "עיסוי ראש",
          organicPosition: 8,
          organicUrl: serviceUrl,
          organicPageLabel: null,
          organicPageNumber: 1,
          aiStatus: "not_shown",
          organicDepthChecked: 20,
        },
      ],
      discoveryRows: [],
      rich: [],
      scannedPages: pages,
    });
    assert.ok(label.some((r) => r.where.includes("עיסוי ראש יפני")));
    assert.ok(index.get(serviceUrl.split("#")[0]!.replace(/\/$/, "").toLowerCase())?.includes("עיסוי"));
  });
});

describe("mock suite — profile archetypes", () => {
  const prevAiProvider = process.env.BUSINESS_VISIBILITY_AI_PROVIDER;
  const prevVis = process.env.SEARCH_VISIBILITY_PROVIDER;
  const prevDfsLogin = process.env.DATAFORSEO_LOGIN;
  const prevDfsPassword = process.env.DATAFORSEO_PASSWORD;

  after(() => {
    if (prevAiProvider === undefined) delete process.env.BUSINESS_VISIBILITY_AI_PROVIDER;
    else process.env.BUSINESS_VISIBILITY_AI_PROVIDER = prevAiProvider;
    process.env.SEARCH_VISIBILITY_PROVIDER = prevVis;
    if (prevDfsLogin === undefined) delete process.env.DATAFORSEO_LOGIN;
    else process.env.DATAFORSEO_LOGIN = prevDfsLogin;
    if (prevDfsPassword === undefined) delete process.env.DATAFORSEO_PASSWORD;
    else process.env.DATAFORSEO_PASSWORD = prevDfsPassword;
  });

  it("runs nationwide, store and non-IL profiles without paid providers", async () => {
    process.env.BUSINESS_VISIBILITY_AI_PROVIDER = "mock";
    process.env.SEARCH_VISIBILITY_PROVIDER = "mock";
    delete process.env.DATAFORSEO_LOGIN;
    delete process.env.DATAFORSEO_PASSWORD;
    const archetypes: BusinessProfile[] = [
      { ...SOV_PROFILE, businessModel: "services", serviceAreas: ["ישראל"] },
      {
        ...SOV_PROFILE,
        businessName: "חנות דוגמה",
        domain: "shop.example.co.il",
        homeUrl: "https://shop.example.co.il/",
        businessModel: "store",
        offerings: ["תכשיטים"],
        serviceAreas: [],
      },
      {
        ...SOV_PROFILE,
        businessName: "Sample SaaS",
        domain: "app.example.com",
        homeUrl: "https://app.example.com/",
        businessModel: "saas",
        offerings: ["CRM"],
        serviceAreas: ["United States"],
        targetMarket: { countryCode: "US", countryLabel: "United States", searchLanguage: "en", label: "US" },
      },
    ];
    const homeHtml = "<html><head><title>דוגמה</title></head><body><h1>שירותים</h1></body></html>";
    const page: AnalyzablePage = {
      url: archetypes[0]!.homeUrl,
      label: "Home",
      role: "home",
      parsed: parsePageHtml(homeHtml, archetypes[0]!.homeUrl),
      headerRobots: "",
      truncated: false,
      readable: true,
    };
    for (const profile of archetypes) {
      page.url = profile.homeUrl;
      page.parsed = parsePageHtml(homeHtml, profile.homeUrl);
      const report = await runBusinessVisibilitySuite({
        locale: profile.targetMarket.searchLanguage === "en" ? "en" : "he",
        profile,
        siteReport: minimalSiteReport(profile),
        pages: [page],
        pageHtml: new Map([[profile.homeUrl, homeHtml]]),
        googleQueries: [],
        searchLocation: { granularity: "country" },
      });
      assert.equal(report.ok, true);
      assert.equal(report.publicProfileSearchCompleted, true);
      const brand = report.aiQueries.find((q) => q.kind === "brand_recognition");
      assert.ok(brand);
      assert.ok(!brand.query.includes(profile.domain), brand.query);
    }
  });
});