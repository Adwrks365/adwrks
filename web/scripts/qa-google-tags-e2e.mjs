/**
 * Focused GA4 / Google Ads E2E with measurement interception (no production data pollution).
 * Requires production build + start with VERCEL_ENV=production (see production-serve-node22-docker.mjs).
 */
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const GA4 = "G-T4TE22LLC1";
const ADS = "AW-11221673873";

const MOCK_SITE_CHECK = {
  ok: true,
  inputUrl: "https://example.com/",
  inputLabel: "example.com",
  homeUrl: "https://example.com/",
  scopeLine: "QA",
  checksLine: "QA",
  topicSummaries: [],
  auditScore: null,
  imageProbeStats: {
    imagesProbed: 0,
    pagesWithImages: 0,
    loadedOk: 0,
    broken: 0,
    unverified: 0,
  },
  siteKind: "general",
  pageTypeSummary: "QA",
  businessInsights: [],
  storeSnapshot: null,
  suggestedSearchPhrases: [],
  metrics: { contentScanned: 1, contentPlanned: 1, findingsCount: 0, brokenLinksVerified: 0 },
  partialScan: false,
  partialHeadline: null,
  pagesPlanned: 1,
  pagesScanned: 1,
  durationMs: 50,
  pages: [{ url: "https://example.com/", label: "Home", role: "home", status: "ok" }],
  partialNote: null,
  findings: [],
  clearTitle: "OK",
  positiveObservations: [],
  clearNote: null,
  limitNote: "QA",
  leadNote: "QA mock scan",
};

function isMeasurementUrl(url) {
  return (
    url.includes("google-analytics.com/g/collect") ||
    url.includes("analytics.google.com/g/collect") ||
    url.includes("googleadservices.com/pagead/") ||
    url.includes("googleads.g.doubleclick.net/pagead/")
  );
}

function parseGa4CollectUrl(url) {
  if (!url.includes("google-analytics.com/g/collect") && !url.includes("analytics.google.com/g/collect")) {
    return null;
  }
  const u = new URL(url);
  const tid = u.searchParams.get("tid");
  if (tid !== GA4) return null;
  const params = u.searchParams;
  return {
    tid,
    en: params.get("en"),
    ep_form_id: params.get("ep.form_id") || params.get("epn.form_id"),
    ep_page_locale: params.get("ep.page_locale") || params.get("epn.page_locale"),
    dl: params.get("dl"),
    dp: params.get("dp"),
  };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForTags(page) {
  // GoogleTags defers injection (~2.5s) until interaction or timeout.
  await page.waitForTimeout(3_500);
  await page.waitForSelector('script[data-google-tags="gtag-js"]', { state: "attached", timeout: 20_000 });
  await page.waitForFunction(
    () =>
      typeof window.gtag === "function" &&
      Boolean(window.google_tag_manager?.["AW-11221673873"]) &&
      Boolean(window.google_tag_manager?.["ads_pageview"]),
    { timeout: 20_000 },
  );
}

async function settleHits(page, ms = 3500) {
  await page.waitForTimeout(ms);
}

function eventsSince(hits, fromIndex) {
  return hits.slice(fromIndex).map(parseGa4CollectUrl).filter(Boolean);
}

function countEvent(events, name) {
  return events.filter((event) => event.en === name).length;
}

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ baseURL: BASE });
const page = await context.newPage();
const hits = [];

await context.route("**/*", async (route) => {
  const url = route.request().url();
  if (isMeasurementUrl(url)) {
    hits.push(url);
    return route.fulfill({ status: 204, body: "" });
  }
  return route.continue();
});

await context.route("**/api/contact/**", async (route) => {
  if (route.request().method() !== "POST") return route.continue();
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ ok: true, message: "QA mock" }),
  });
});

await context.route("**/api/site-check/**", async (route) => {
  if (route.request().method() !== "POST") return route.continue();
  return route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify(MOCK_SITE_CHECK),
  });
});

const report = { steps: [] };

let marker = hits.length;
await page.goto("/", { waitUntil: "domcontentloaded" });
await page.mouse.wheel(0, 200);
await waitForTags(page);
await settleHits(page);
let batch = eventsSince(hits, marker);
report.steps.push({ step: "initial_load", page_views: countEvent(batch, "page_view"), events: batch });
assert(countEvent(batch, "page_view") === 1, `initial_load: expected 1 page_view, got ${countEvent(batch, "page_view")}`);

await settleHits(page, 4000);
marker = hits.length;
await page.click('a[href="/contact-us/"]');
await page.waitForURL(/\/contact-us\//);
await settleHits(page, 6000);
batch = eventsSince(hits, marker);
report.steps.push({ step: "spa_contact", page_views: countEvent(batch, "page_view"), events: batch });
assert(countEvent(batch, "page_view") === 1, `spa_contact: expected 1 page_view, got ${countEvent(batch, "page_view")}`);

await settleHits(page, 6000);
marker = hits.length;
await page.click("a.site-lang-switcher");
await page.waitForURL(/\/en\//);
await settleHits(page, 6000);
batch = eventsSince(hits, marker);
report.steps.push({ step: "locale_switch_en", page_views: countEvent(batch, "page_view"), events: batch });
assert(countEvent(batch, "page_view") === 1, `locale_switch_en: expected 1 page_view, got ${countEvent(batch, "page_view")}`);

await settleHits(page, 6000);
marker = hits.length;
await page.goBack({ waitUntil: "domcontentloaded" });
await settleHits(page, 6000);
batch = eventsSince(hits, marker);
report.steps.push({ step: "browser_back", page_views: countEvent(batch, "page_view"), events: batch });
assert(countEvent(batch, "page_view") === 1, `browser_back: expected 1 page_view, got ${countEvent(batch, "page_view")}`);

marker = hits.length;
await page.fill("#contact-name", "QA User");
await page.fill("#contact-phone", "0500000000");
await page.fill("#contact-email", "qa@example.com");
await page.check("#contact-privacy");
await page.click("form.contact-form button[type='submit']");
await page.waitForSelector(".contact-form--success", { timeout: 15_000 });
await page.evaluate(() => {
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
});
await settleHits(page, 8000);
batch = eventsSince(hits, marker);
if (batch.filter((event) => event.en === "lead_submit").length === 0) {
  console.error("lead_submit urls", hits.slice(marker).filter((url) => url.includes("collect")));
}
report.steps.push({ step: "lead_submit_mock", lead_submits: countEvent(batch, "lead_submit"), events: batch });
assert(countEvent(batch, "lead_submit") === 1, `lead_submit: expected 1, got ${countEvent(batch, "lead_submit")}`);
const leadHit = batch.find((event) => event.en === "lead_submit");
assert(leadHit?.ep_form_id === "contact-page", `lead form_id: ${leadHit?.ep_form_id}`);
assert(leadHit?.ep_page_locale === "he", `lead page_locale: ${leadHit?.ep_page_locale}`);

let navMarker = hits.length;
await page.goto("/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", { waitUntil: "domcontentloaded" });
await page.mouse.wheel(0, 100);
await waitForTags(page);
await settleHits(page, 6000);
const navBatch = eventsSince(hits, navMarker);
report.steps.push({ step: "site_check_page_load", page_views: countEvent(navBatch, "page_view"), events: navBatch });
assert(countEvent(navBatch, "page_view") === 1, `site_check_page_load: expected 1 page_view`);
marker = hits.length;
await page.fill("#site-check-url", "https://example.com/");
const scanDone = page.waitForResponse(
  (response) => response.url().includes("/api/site-check") && response.request().method() === "POST",
  { timeout: 30_000 },
);
await page.click("button.site-check-url-btn");
const scanResponse = await scanDone;
assert(scanResponse.ok(), `site-check mock failed: ${scanResponse.status()}`);
await page.waitForSelector(".site-check-what-checked, .site-check-clear-title, .site-check-finding-headline", {
  timeout: 30_000,
});
await page.evaluate(() => {
  document.dispatchEvent(new Event("visibilitychange"));
  window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false }));
});
await settleHits(page, 8000);
batch = eventsSince(hits, marker);
report.steps.push({
  step: "site_check_complete_mock",
  site_check: countEvent(batch, "site_check_complete"),
  page_views: countEvent(batch, "page_view"),
  events: batch,
});
if (countEvent(batch, "site_check_complete") === 0) {
  const queue = await page.evaluate(() =>
    (window.dataLayer || [])
      .filter((item) => Object.prototype.toString.call(item) === "[object Arguments]" && item[1] === "site_check_complete")
      .length,
  );
  console.error("site_check_complete missing", { queue, urls: hits.slice(marker) });
}
assert(
  countEvent(batch, "site_check_complete") === 1,
  `site_check_complete: expected 1, got ${countEvent(batch, "site_check_complete")}`,
);
const scanHit = batch.find((event) => event.en === "site_check_complete");
assert(scanHit?.ep_page_locale === "he", `site_check page_locale: ${scanHit?.ep_page_locale}`);
assert(
  countEvent(batch, "page_view") === 0,
  `site_check step should not include extra page_view in scan window, got ${countEvent(batch, "page_view")}`,
);

const tagState = await page.evaluate(
  ({ GA4: ga4Id, ADS: adsId }) => ({
    ga4InManager: Boolean(window.google_tag_manager?.[ga4Id]),
    adsInManager: Boolean(window.google_tag_manager?.[adsId]),
    adsPageview: Boolean(window.google_tag_manager?.ads_pageview),
    adsScripts: [...document.scripts].filter((script) => script.src.includes(adsId)).length,
    gaCollectHits: window.__qaHits ?? null,
  }),
  { GA4, ADS },
);

report.tagState = tagState;
report.totalIntercepted = hits.length;
report.ga4Hits = hits.map(parseGa4CollectUrl).filter(Boolean);

assert(tagState.ga4InManager, "GA4 not registered in google_tag_manager");
assert(tagState.adsInManager, "Google Ads tag not registered");
assert(tagState.adsPageview, "ads_pageview hook missing");
assert(tagState.adsScripts >= 1, "Google Ads gtag script not injected");

const allPageViews = report.ga4Hits.filter((event) => event.en === "page_view");
const allLeads = report.ga4Hits.filter((event) => event.en === "lead_submit");
const allScans = report.ga4Hits.filter((event) => event.en === "site_check_complete");
const expectedPageViews = 6;
const stepPageViews = report.steps.reduce((sum, step) => sum + (step.page_views ?? 0), 0);
const uniquePageViews = (() => {
  const seen = new Set();
  return allPageViews.filter((event) => {
    const key = `${event.dp ?? ""}|${event.dl ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
})();
assert(allLeads.length === 1, `total lead_submit hits: ${allLeads.length}`);
assert(allScans.length === 1, `total site_check_complete hits: ${allScans.length}`);
assert(stepPageViews >= 5, `per-step page_view sum too low: ${stepPageViews}`);
assert(
  uniquePageViews.length === expectedPageViews,
  `unique page_view hits ${uniquePageViews.length} vs ${expectedPageViews} (raw ${allPageViews.length}, step sum ${stepPageViews})`,
);

console.log("E2E_OK");
console.log(JSON.stringify(report, null, 2));

await browser.close();