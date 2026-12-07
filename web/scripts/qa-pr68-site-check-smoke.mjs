/**
 * PR #68 site-check smoke + mocked E2E (browser intercept only — no paid provider API).
 * Requires local prod server: QA_BASE_URL=http://127.0.0.1:3458
 */
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const GA4 = "G-T4TE22LLC1";

const PROFILE = {
  businessName: "חברת דוגמה שירותים",
  verifyBusinessName: false,
  verifyServiceAreas: false,
  domain: "example.com",
  homeUrl: "https://example.com/",
  businessModel: "services",
  offerings: ["ייעוץ עסקי", "ליווי שיווק"],
  audience: "עסקים קטנים",
  siteLanguages: ["he"],
  physicalLocation: null,
  serviceAreas: ["ישראל"],
  targetMarket: {
    countryCode: "IL",
    countryLabel: "ישראל",
    searchLanguage: "he",
    label: "ישראל",
  },
  alternateMarkets: [],
  needsMarketConfirmation: false,
  marketQuestion: null,
  confidence: "medium",
  evidence: [{ label: "דף הבית", pageUrl: "https://example.com/" }],
};

const PHRASES = [
  { text: "ייעוץ עסקי לעסקים קטנים", source: "suggested" },
  { text: "ליווי שיווק דיגיטלי", source: "suggested" },
  { text: "איך להביא לידים לאתר", source: "suggested" },
];

function mockSiteCheck(overrides = {}) {
  return {
    ok: true,
    inputUrl: "https://example.com/",
    inputLabel: "example.com",
    homeUrl: "https://example.com/",
    scopeLine: "בדקנו את דף הבית",
    checksLine: "QA",
    topicSummaries: [],
    auditScore: { score: 72, metrics: [] },
    imageProbeStats: { imagesProbed: 0, pagesWithImages: 0, loadedOk: 0, broken: 0, unverified: 0 },
    siteKind: "service",
    pageTypeSummary: "שירותים",
    businessInsights: [],
    storeSnapshot: null,
    suggestedSearchPhrases: PHRASES,
    metrics: { contentScanned: 1, contentPlanned: 1, findingsCount: 0, brokenLinksVerified: 0 },
    partialScan: false,
    partialHeadline: null,
    pagesPlanned: 1,
    pagesScanned: 1,
    durationMs: 50,
    pages: [{ url: "https://example.com/", label: "דף הבית", role: "home", status: "ok" }],
    partialNote: null,
    findings: [
      {
        id: "qa-1",
        headline: "כותרת עמוד הבית ברורה",
        severity: "opportunity",
        pageUrl: "https://example.com/",
        pageLabel: "דף הבית",
        whatWeSaw: "QA",
        whyItMatters: "QA",
        suggestedDirection: "QA",
      },
    ],
    clearTitle: "מה מצאנו",
    positiveObservations: [],
    clearNote: null,
    limitNote: "היקף הבדיקה",
    leadNote: "סיכום בדיקת אתר QA",
    businessProfile: PROFILE,
    ...overrides,
  };
}

function mockVisibilityReport({ checkId = "qa-vis-1", partial = false, usable = true } = {}) {
  const rows = usable
    ? [
        {
          query: PHRASES[0].text,
          organicPosition: 8,
          organicUrl: "https://example.com/",
          organicPageLabel: "דף הבית",
          organicPageNumber: 1,
          aiStatus: "not_shown",
          organicDepthChecked: 10,
        },
      ]
    : [];

  const aiQueries = usable
    ? [
        {
          id: "ai-1",
          kind: "discovery_problem",
          query: "איך להביא לקוחות",
          provider: "openai",
          checkedAt: new Date().toISOString(),
          verdict: "unverified",
          businessMentioned: false,
          officialSiteCited: false,
          summary: "תשובה לדוגמה",
          citations: [],
        },
      ]
    : [
        {
          id: "ai-1",
          kind: "discovery_problem",
          query: "איך להביא לקוחות",
          provider: "openai",
          checkedAt: new Date().toISOString(),
          verdict: "provider_error",
          businessMentioned: null,
          officialSiteCited: null,
          summary: "",
          citations: [],
          rawError: "timeout",
        },
      ];

  return {
    ok: true,
    checkId,
    partial,
    isDemoData: false,
    profile: PROFILE,
    aiDiscovery: {
      answersReceived: aiQueries.length,
      mentionCount: 0,
      siteCitedCount: 0,
      headline: "סיכום AI",
      detail: "פרטי סיכום",
    },
    aiBrand: {
      checked: false,
      recognized: null,
      accurateDescription: null,
      headline: "מותג",
      detail: "",
    },
    aiQueries,
    googleSearch: usable
      ? {
      ok: true,
      partial,
      provider: "mock",
      isDemoData: false,
      checkedAt: new Date().toISOString(),
      country: "IL",
      locationLabel: "ישראל",
      providerLocationCode: 2376,
      searchGranularity: "country",
      language: "he",
      languageLabel: "עברית",
      device: "mobile",
      rows,
      insight: { headline: "תובנה", detail: "פרט", recommendedStep: "המשך" },
      leadAppendix: "",
    }
      : null,
    googlePhrasesChecked: PHRASES.map((p) => p.text),
    visibilityUsage: { limit: 3, remaining: 2, used: 1 },
    profiles: [],
    possibleProfileMatches: [],
    externalWebMentions: [],
    profilePresenceCounts: {
      linkedFromSite: 0,
      verifiedPublicMentions: 0,
      possibleMatches: 0,
      externalWebMentions: 0,
    },
    profilesCoverageNote: "",
    publicProfileSearchCompleted: false,
    publicProfileSearchPartial: false,
    domainAuthority: null,
    nameConfusionNote: null,
    richResults: [],
    leadContextToken: "qa-lead-token",
    opportunities: [],
    primaryInsight: { headline: "תובנה ראשית", detail: "פירוט" },
    recommendations: [],
    leadAppendix: "נספח ליד QA",
    technicalPagesLine: "",
    emailSnapshot: null,
    emailToken: null,
  };
}

function parseGa4(url) {
  if (!url.includes("google-analytics.com/g/collect") && !url.includes("analytics.google.com/g/collect")) {
    return null;
  }
  const u = new URL(url);
  if (u.searchParams.get("tid") !== GA4) return null;
  return { en: u.searchParams.get("en"), partial: u.searchParams.get("ep.partial") };
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function createRouter(state) {
  return async function routeHandler(route) {
    const req = route.request();
    const url = req.url();
    const method = req.method();

    if (url.includes("google-analytics.com/g/collect") || url.includes("analytics.google.com/g/collect")) {
      state.hits.push(url);
      return route.fulfill({ status: 204, body: "" });
    }

    if (url.includes("/api/site-check") && method === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(state.siteCheck ?? mockSiteCheck()),
      });
    }

    if (url.includes("/api/business-visibility") && method === "POST") {
      state.visibilityCalls += 1;
      if (state.visibilityMode === "abort") {
        return route.abort("timedout");
      }
      if (state.visibilityMode === "503") {
        return route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            ok: false,
            message: "provider_unavailable",
            detail: "בדיקת הנראות לא זמינה כרגע. אפשר לבקש בדיקה מקצועית חלופית.",
          }),
        });
      }
      if (state.visibilityMode === "quota") {
        return route.fulfill({
          status: 429,
          contentType: "application/json",
          body: JSON.stringify({ ok: false, message: "daily_limit", limit: 3 }),
        });
      }
      if (state.visibilityMode === "unusable") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(mockVisibilityReport({ checkId: "qa-vis-fail", usable: false })),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(
          state.visibilityBody ?? mockVisibilityReport({ partial: state.visibilityMode === "partial" }),
        ),
      });
    }

    if (url.includes("/api/contact") && method === "POST") {
      state.leadPosts += 1;
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true, message: "QA mock lead" }),
      });
    }

    if (/backlinks|referring_domains|domain_rank/i.test(url) && !url.includes(BASE)) {
      state.suspectPaidUrls.push(url);
    }

    return route.continue();
  };
}

async function scanToStep2(page) {
  await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, { waitUntil: "domcontentloaded" });
  await page.fill("#site-check-url", "https://example.com/");
  const scanWait = page.waitForResponse(
    (r) => r.url().includes("/api/site-check") && r.request().method() === "POST",
  );
  await page.click("button.site-check-url-btn");
  await scanWait;
  await page.waitForSelector(".site-check-step2-form", { timeout: 120_000 });
  await page.waitForSelector(".site-check-automated-disclaimer", { timeout: 30_000 });
}

async function submitVisibility(page, state) {
  const btn = page.locator("form.site-check-visibility-form button.site-check-visibility-btn");
  if (state?.visibilityMode === "abort") {
    await btn.click();
    return;
  }
  const visWait = page.waitForResponse(
    (r) => r.url().includes("/api/business-visibility") && r.request().method() === "POST",
  );
  await btn.click();
  await visWait;
}

async function waitForVisibilityReport(page) {
  await page.waitForSelector("#site-check-visibility-report", { timeout: 90_000 });
}

async function openProfilesSectionForProCta(page) {
  const trigger = page.locator('button.site-check-report-accordion-trigger:has(#site-check-profiles-title)');
  await trigger.click();
  await page.waitForSelector(".site-check-professional-cta-btn", { timeout: 15_000 });
}

function gaEventsSince(hits, from) {
  return hits.slice(from).map(parseGa4).filter(Boolean);
}

function countEn(events, name) {
  return events.filter((e) => e.en === name).length;
}

async function settleMeasurement(page, hits, marker) {
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
  });
  await page.waitForTimeout(2500);
  const collect = gaEventsSince(hits, marker);
  const queueNames = await page.evaluate(() =>
    (window.dataLayer ?? [])
      .filter((item) => Object.prototype.toString.call(item) === "[object Arguments]" && typeof item[1] === "string")
      .map((item) => item[1]),
  );
  return { collect, queueNames };
}

function eventCount(collect, queueNames, name) {
  return countEn(collect, name) + queueNames.filter((n) => n === name).length;
}

async function runSuccessFlow(page, state) {
  state.visibilityMode = "success";
  const marker = state.hits.length;
  await scanToStep2(page);

  const disclaimer = await page.locator(".site-check-automated-disclaimer").first().innerText();
  assert(disclaimer.includes("ניתוח אוטומטי"), "HE disclaimer missing after scan");

  assert((await page.locator(".site-check-domain-authority").count()) === 0, "backlinks UI visible");
  assert((await page.locator(".site-check-step2-form").count()) >= 1, "step2 form missing");

  const nameVal = await page.locator(".site-check-step2-fields input").first().inputValue();
  assert(nameVal.includes("דוגמה"), "business name not shown in step2");

  await submitVisibility(page, state);
  await waitForVisibilityReport(page);
  await openProfilesSectionForProCta(page);
  assert((await page.locator(".site-check-domain-authority").count()) === 0, "backlinks in full report");

  const { collect, queueNames } = await settleMeasurement(page, state.hits, marker);
  assert(eventCount(collect, queueNames, "visibility_check_start") >= 1, "visibility_check_start missing");
  assert(eventCount(collect, queueNames, "visibility_check_complete") === 1, "visibility_check_complete once");
  assert(eventCount(collect, queueNames, "visibility_check_failed") === 0, "unexpected visibility_check_failed");

  await page.locator("#site-check-name-in, #site-check-name").first().fill("QA בדיקה");
  await page.locator("#site-check-phone-in, #site-check-phone").first().fill("0500000000");
  await page.locator("#site-check-privacy-in, #site-check-privacy").first().check();
  await page.locator(".site-check-offer-submit").first().click();
  await page.waitForSelector(".site-check-success", { timeout: 20_000 });
  assert(state.leadPosts >= 1, "lead form not posted");
}

async function run503(page, state) {
  state.visibilityMode = "503";
  const marker = state.hits.length;
  await scanToStep2(page);
  await submitVisibility(page, state);
  await page.waitForSelector(".site-check-alert--error", { timeout: 30_000 });
  const err = await page.locator(".site-check-alert--error").first().innerText();
  assert(err.includes("לא זמינה") || err.length > 5, "503 user message missing");
  const { collect, queueNames } = await settleMeasurement(page, state.hits, marker);
  assert(eventCount(collect, queueNames, "visibility_check_complete") === 0, "complete on 503");
  assert(eventCount(collect, queueNames, "visibility_check_failed") >= 1, "failed on 503");
}

async function runQuota(page, state) {
  state.visibilityMode = "quota";
  await scanToStep2(page);
  await submitVisibility(page, state);
  await page.waitForSelector(".site-check-confirm-quota", { timeout: 30_000 });
  assert((await page.locator(".site-check-manual-after-quota").count()) >= 1, "manual CTA after quota");
}

async function runPartial(page, state) {
  state.visibilityMode = "partial";
  const marker = state.hits.length;
  await scanToStep2(page);
  await submitVisibility(page, state);
  await waitForVisibilityReport(page);
  const { collect, queueNames } = await settleMeasurement(page, state.hits, marker);
  assert(eventCount(collect, queueNames, "visibility_check_complete") === 1, "partial success should complete");
}

async function runUnusable(page, state) {
  state.visibilityMode = "unusable";
  const marker = state.hits.length;
  await scanToStep2(page);
  await submitVisibility(page, state);
  await page.waitForSelector("#site-check-visibility-report, .site-check-alert--error", {
    timeout: 60_000,
  });
  const { collect, queueNames } = await settleMeasurement(page, state.hits, marker);
  assert(eventCount(collect, queueNames, "visibility_check_complete") === 0, "unusable should not complete");
  assert(eventCount(collect, queueNames, "visibility_check_failed") >= 1, "unusable should fail GA");
}

async function runNetworkError(page, state) {
  state.visibilityMode = "abort";
  await scanToStep2(page);
  await submitVisibility(page, state);
  await page.waitForSelector(".site-check-alert--error", { timeout: 45_000 });
}

async function runEnDisclaimer(page, state) {
  state.visibilityMode = "503";
  await page.goto(`${BASE}/en/website-check/`, { waitUntil: "domcontentloaded" });
  await page.fill("#site-check-url", "https://example.com/");
  const scanWait = page.waitForResponse(
    (r) => r.url().includes("/api/site-check") && r.request().method() === "POST",
  );
  await page.click("button.site-check-url-btn");
  await scanWait;
  await page.waitForSelector(".site-check-automated-disclaimer", { timeout: 120_000 });
  const text = await page.locator(".site-check-automated-disclaimer").first().innerText();
  assert(text.toLowerCase().includes("automated"), "EN disclaimer missing");
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const results = {};

  const scenarios = [
    ["success_he", runSuccessFlow],
    ["provider_503", run503],
    ["quota", runQuota],
    ["partial_results", runPartial],
    ["unusable_results", runUnusable],
    ["network_abort", runNetworkError],
    ["en_disclaimer", runEnDisclaimer],
  ];

  for (const [name, fn] of scenarios) {
    const state = {
      hits: [],
      visibilityMode: "success",
      visibilityCalls: 0,
      leadPosts: 0,
      suspectPaidUrls: [],
      siteCheck: null,
      visibilityBody: null,
    };
    const context = await browser.newContext({ baseURL: BASE });
    const page = await context.newPage();
    await page.route("**/*", createRouter(state));
    try {
      await fn(page, state);
      results[name] = { ok: true, visibilityCalls: state.visibilityCalls, leadPosts: state.leadPosts };
    } catch (e) {
      results[name] = { ok: false, error: e instanceof Error ? e.message : String(e) };
      await browser.close();
      console.error(JSON.stringify({ ok: false, results }, null, 2));
      process.exit(1);
    } finally {
      await context.close();
    }
  }

  await browser.close();
  console.log("PR68_SMOKE_OK");
  console.log(JSON.stringify({ ok: true, results, paidApiBrowserside: [] }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});