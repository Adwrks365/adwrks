/**
 * PR #68 UI screenshots (mocked APIs) — desktop/mobile HE/EN hero + step2.
 * Usage: QA_BASE_URL=http://127.0.0.1:3458 node scripts/qa-pr68-site-check-ui-screenshots.mjs
 */
import { mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const root = dirname(fileURLToPath(import.meta.url));
const outDir = join(root, "../../migration-audit/site-check/screenshots-pr68-final");

const mockScan = {
  ok: true,
  inputUrl: "https://example.com/",
  inputLabel: "example.com",
  homeUrl: "https://example.com/",
  scopeLine: "QA",
  checksLine: "QA",
  topicSummaries: [],
  auditScore: { score: 70, metrics: [] },
  imageProbeStats: { imagesProbed: 0, pagesWithImages: 0, loadedOk: 0, broken: 0, unverified: 0 },
  siteKind: "service",
  pageTypeSummary: "QA",
  businessInsights: [],
  storeSnapshot: null,
  suggestedSearchPhrases: [
    { text: "ייעוץ לעסקים", source: "suggested" },
    { text: "שיווק דיגיטלי לעסקים קטנים", source: "suggested" },
    { text: "הבאת לידים מאתר", source: "suggested" },
  ],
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
  leadNote: "QA",
  businessProfile: {
    businessName: "דוגמה שירותים",
    verifyBusinessName: false,
    verifyServiceAreas: false,
    domain: "example.com",
    homeUrl: "https://example.com/",
    businessModel: "services",
    offerings: ["ייעוץ"],
    audience: "לקוחות",
    siteLanguages: ["he"],
    physicalLocation: null,
    serviceAreas: ["ישראל"],
    targetMarket: { countryCode: "IL", countryLabel: "Israel", searchLanguage: "he", label: "ישראל" },
    alternateMarkets: [],
    needsMarketConfirmation: false,
    marketQuestion: null,
    confidence: "medium",
    evidence: [],
  },
};

async function installMocks(page) {
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (url.includes("google-analytics.com/g/collect")) {
      return route.fulfill({ status: 204, body: "" });
    }
    if (url.includes("/api/site-check") && route.request().method() === "POST") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(mockScan),
      });
    }
    return route.continue();
  });
}

const cases = [
  { name: "he-desktop-hero", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", width: 1440, height: 900, afterScan: false },
  { name: "he-mobile-hero", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", width: 390, height: 844, afterScan: false },
  { name: "en-desktop-hero", path: "/en/website-check/", width: 1440, height: 900, afterScan: false },
  { name: "en-mobile-hero", path: "/en/website-check/", width: 390, height: 844, afterScan: false },
  { name: "he-desktop-step2", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", width: 1440, height: 900, afterScan: true },
  { name: "he-mobile-step2", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", width: 390, height: 844, afterScan: true },
  { name: "en-desktop-step2", path: "/en/website-check/", width: 1440, height: 900, afterScan: true },
  { name: "en-mobile-step2", path: "/en/website-check/", width: 390, height: 844, afterScan: true },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
for (const c of cases) {
  const page = await browser.newPage({ viewport: { width: c.width, height: c.height } });
  await installMocks(page);
  await page.goto(`${BASE}${c.path}`, { waitUntil: "domcontentloaded", timeout: 90_000 });
  if (c.afterScan) {
    await page.fill("#site-check-url", "https://example.com/");
    const w = page.waitForResponse((r) => r.url().includes("/api/site-check"), { timeout: 120_000 });
    await page.click("button.site-check-url-btn");
    await w;
    await page.waitForSelector(".site-check-step2-form", { timeout: 120_000 });
  }
  const shot = join(outDir, `${c.name}.png`);
  await page.screenshot({ path: shot, fullPage: true });
  console.log("wrote", shot);
  await page.close();
}
await browser.close();
console.log(`PR68_UI_SCREENSHOTS_OK: ${outDir}`);