/**
 * Express production regression — mock only.
 *
 *   BUSINESS_VISIBILITY_DEMO_SCENARIO=express_regression
 *   SITE_CHECK_DEMO_SCENARIO=express_hovalot
 *   SEARCH_VISIBILITY_DEMO_SCENARIO=express_regression
 *   BUSINESS_VISIBILITY_AI_PROVIDER=mock SEARCH_VISIBILITY_PROVIDER=mock
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3055").replace(/\/$/, "");

const EXPRESS = "https://express-hovalot.co.il/";
const TRACKING_PHRASES = ["שירותי הובלה בירושלים", "חברת הובלות בירושלים"];

const { chromium, devices } = await import("playwright");
const browser = await chromium.launch();
const report = { base: BASE, at: new Date().toISOString(), asserts: [], api: [] };

function assertHas(text, needle, id) {
  if (!text.includes(needle)) throw new Error(`assert_${id}`);
  report.asserts.push(id);
}

function assertNot(text, needle, id) {
  if (text.includes(needle)) throw new Error(`assert_no_${id}`);
  report.asserts.push(`no_${id}`);
}

async function ensureChromeClear(page) {
  const btn = page.getByRole("button", { name: "מאשר/ת" });
  if (await btn.isVisible().catch(() => false)) await btn.click();
  await page.waitForTimeout(300);
}

async function waitScanDone(page) {
  await page.locator("#site-check-results").scrollIntoViewIfNeeded().catch(() => undefined);
  await page
    .locator("#site-check-results .site-check-running")
    .waitFor({ state: "hidden", timeout: 240_000 })
    .catch(() => undefined);
  const phrase = page.locator(".site-check-phrase-confirm");
  await phrase.waitFor({ state: "visible", timeout: 120_000 });
}

async function runSiteCheck(page) {
  await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });
  await ensureChromeClear(page);
  await page.locator("#site-check-url").fill(EXPRESS);
  const res = await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes("/api/site-check") && r.request().method() === "POST",
      { timeout: 120_000 },
    ),
    page.locator(".site-check-url-btn").click(),
  ]).then(([r]) => r);
  if (res.status() !== 200) throw new Error(`site-check_failed: ${res.status()}`);
  await waitScanDone(page);
}

async function fillJerusalemPhrases(page) {
  const inputs = page.locator(".site-check-visibility-queries input[type='text']");
  await inputs.nth(0).fill(TRACKING_PHRASES[0]);
  await inputs.nth(1).fill(TRACKING_PHRASES[1]);
  await inputs.nth(2).fill("");
}

async function fillJerusalemArea(page) {
  const grid = page.locator('.site-check-profile-grid label:has(span:text("אזור פעילות העסק")) input');
  await grid.waitFor({ state: "visible" });
  await grid.fill("ירושלים");
  await page.locator(".site-check-search-location-select").selectOption({ label: "ירושלים" });
}

const context = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
const page = await context.newPage();

try {
  await runSiteCheck(page);
  await fillJerusalemArea(page);
  await fillJerusalemPhrases(page);

  const visPromise = page.waitForResponse(
    (r) => r.url().includes("/api/business-visibility") && r.request().method() === "POST",
    { timeout: 120_000 },
  );
  await page.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
  const visRes = await visPromise;
  const visBody = await visRes.json().catch(() => ({}));
  report.api.push({ endpoint: "/api/business-visibility/", status: visRes.status(), checkId: visBody.checkId });

  await page.locator(".site-check-visibility-stack").waitFor({ timeout: 120_000 });
  const stack = await page.locator(".site-check-visibility-stack").innerText();
  const discovery = await page.locator(".site-check-visibility-ai").innerText();
  const google = await page.locator(".site-check-google-visibility").innerText();

  assertNot(stack, "בדיקות בתשלום היום", "no_paid_quota_line");
  const customerQuestions = await page
    .locator(".site-check-visibility-ai .site-check-ai-query-item strong")
    .allInnerTexts();
  for (const q of customerQuestions) {
    if (q.includes("אקספרס")) throw new Error("assert_discovery_query_no_brand");
  }
  report.asserts.push("discovery_query_no_brand");
  assertHas(discovery, "מומלצות", "customer_question_phrasing");
  assertHas(discovery, "הוזכר: כן", "mention_yes");
  assertNot(stack, "**", "no_bold_markdown");
  assertNot(stack, "«", "no_guillemets");
  assertNot(stack, "`", "no_backticks");
  assertHas(google, "19 התוצאות האורגניות", "organic_depth_19");
  assertHas(google, "לא הוצגה", "ai_overview_not_shown");
  assertHas(google, "לא ניתן לאמת", "ai_overview_unverified");
  assertNot(await page.locator(".site-check-score-card").filter({ hasText: "סקירות AI" }).innerText(), "0/0", "no_ai_score_zero");

  const citations = page.locator(".site-check-ai-citations a");
  if (await citations.count()) {
    const labels = await citations.allInnerTexts();
    const googleLinks = labels.filter((t) => t.includes("חיפוש בגוגל"));
    if (googleLinks.length > 1) throw new Error("assert_deduped_google_citation");
    report.asserts.push("google_citation_label");
  }

  await page.locator('summary:has-text("פירוט התשובה")').first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, "PR39_express_regression_report_he_mobile.png"), fullPage: true });
  await page.locator(".site-check-google-visibility").screenshot({
    path: join(OUT, "PR39_express_regression_google_he_mobile.png"),
  });
  await page.locator(".site-check-visibility-ai").screenshot({
    path: join(OUT, "PR39_express_regression_ai_he_mobile.png"),
  });

  writeFileSync(join(OUT, "PR39_QA_REPORT.json"), JSON.stringify(report, null, 2));
  console.log("OK", report.asserts.join(", "));
} catch (e) {
  writeFileSync(join(OUT, "PR39_QA_REPORT.json"), JSON.stringify({ ...report, error: String(e) }, null, 2));
  throw e;
} finally {
  await context.close();
  await browser.close();
}