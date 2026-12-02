/**
 * PR #35 acceptance — mock only. Dev on SITE_CHECK_BASE (default :3055).
 *
 * Required env on dev:
 *   BUSINESS_VISIBILITY_DEMO_SCENARIO=express_clarity
 *   SITE_CHECK_DEMO_SCENARIO=express_hovalot
 *   SEARCH_VISIBILITY_DEMO_SCENARIO=express_hovalot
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
  if (await page.locator(".cookie-consent").isVisible().catch(() => false)) {
    await btn.click().catch(() => undefined);
    await page.waitForTimeout(400);
  }
}

async function waitScanDone(page) {
  await page.locator("#site-check-results").scrollIntoViewIfNeeded().catch(() => undefined);
  await page
    .locator("#site-check-results .site-check-running")
    .waitFor({ state: "hidden", timeout: 240_000 })
    .catch(() => undefined);
  const scanErr = page.locator("#site-check-results .site-check-alert--error").first();
  const phrase = page.locator(".site-check-phrase-confirm");
  try {
    await phrase.waitFor({ state: "visible", timeout: 120_000 });
  } catch {
    if (await scanErr.isVisible().catch(() => false)) {
      const msg = await scanErr.textContent();
      throw new Error(`scan_error_ui: ${msg?.trim()}`);
    }
    throw new Error("scan_timeout: phrase confirm did not appear");
  }
}

async function runSiteCheck(page) {
  await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });
  await ensureChromeClear(page);
  await page.locator("#site-check-url").waitFor({ state: "visible" });
  await page.locator("#site-check-url").click();
  await page.locator("#site-check-url").fill(EXPRESS);
  await page.waitForFunction(
    () => {
      const input = document.querySelector("#site-check-url");
      return input instanceof HTMLInputElement && input.value.includes("express-hovalot");
    },
    { timeout: 15_000 },
  );
  const res = await Promise.all([
    page.waitForResponse(
      (r) => r.url().includes("/api/site-check") && r.request().method() === "POST",
      { timeout: 120_000 },
    ),
    page.locator(".site-check-url-btn").click(),
  ]).then(([r]) => r);
  const status = res.status();
  let body = {};
  try {
    body = await res.json();
  } catch {
    body = { parseError: true };
  }
  report.api.push({ endpoint: "/api/site-check/", status, body: summarizeApi(body) });
  if (status !== 200 || body.ok === false) {
    throw new Error(`site-check_failed: status=${status} message=${body.message ?? "?"}`);
  }
  await waitScanDone(page);
}

function summarizeApi(body) {
  if (!body || typeof body !== "object") return body;
  const { ok, message, reason, limit, remaining } = body;
  return { ok, message, reason, limit, remaining };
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
  const searchSelect = page.locator(".site-check-search-location-select");
  await searchSelect.waitFor({ state: "visible" });
  await searchSelect.selectOption({ label: "ירושלים" });
}

async function runFullReportFlow() {
  const context = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
  const page = await context.newPage();
  try {
    await runSiteCheck(page);
    await fillJerusalemArea(page);
    await fillJerusalemPhrases(page);

    await page.locator(".site-check-confirm-recap").waitFor({ state: "visible" });
    assertHas(await page.locator(".site-check-confirm-recap").innerText(), TRACKING_PHRASES[0], "recap_phrase_1");
    await page.screenshot({ path: join(OUT, "PR35_visibility_confirm_he_mobile.png"), fullPage: true });

    const visPromise = page.waitForResponse(
      (r) => r.url().includes("/api/business-visibility") && r.request().method() === "POST",
      { timeout: 120_000 },
    );
    await page.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
    await page.getByText("בודקים איפה העסק מופיע בגוגל ובתשובות AI").waitFor({ timeout: 20_000 });

    const visRes = await visPromise;
    const visStatus = visRes.status();
    const visBody = await visRes.json().catch(() => ({}));
    report.api.push({ endpoint: "/api/business-visibility/", status: visStatus, body: summarizeApi(visBody) });
    if (visStatus !== 200 || !("checkId" in visBody)) {
      throw new Error(`business-visibility_failed: status=${visStatus} message=${visBody.message ?? "?"}`);
    }

    await page.locator(".site-check-visibility-stack").waitFor({ timeout: 120_000 });
    const stack = page.locator(".site-check-visibility-stack");
    const text = await stack.innerText();

    assertHas(await page.locator(".site-check-confirm-recap").innerText(), "מאיפה לבדוק את החיפוש בגוגל", "search_from_recap");
    assertHas(text, "אזור פעילות העסק", "business_activity");
    assertHas(text, "ירושלים", "jerusalem_area");
    assertHas(text, "מיקום החיפוש שנבדק: ירושלים, ישראל", "search_location_jerusalem");
    if (visBody.googleSearch?.providerLocationCode !== 1007978) {
      throw new Error(`provider_code_mismatch: ${visBody.googleSearch?.providerLocationCode}`);
    }
    report.asserts.push("provider_code_1007978");
    assertHas(text, "עברית", "language_he");
    assertHas(text, "מה ה־AI מציע ללקוחות", "discovery_title");
    assertHas(text, "מה ה־AI יודע על העסק", "brand_section");
    assertHas(text, "לא הצלחנו לאמת שהתשובה מתייחסת לעסק שלכם", "brand_not_verified");
    assertNot(text, "###", "markdown_heading");
    assertNot(text, "**", "markdown_bold");
    assertHas(text, TRACKING_PHRASES[0], "google_phrase_1");

    const discoveryBlock = await page.locator(".site-check-visibility-ai").innerText();
    assertHas(discoveryBlock, "ירושלים", "discovery_jerusalem");

    await stack.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT, "PR35_visibility_report_he_mobile.png"), fullPage: true });
  } finally {
    await context.close();
  }
}

async function runQuotaManualFlow() {
  const context = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
  const page = await context.newPage();
  let blocked = false;
  await page.route("**/api/business-visibility/**", (route) => {
    if (route.request().method() === "POST" && !blocked) {
      blocked = true;
      return route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, message: "daily_limit", limit: 1, remaining: 0 }),
      });
    }
    return route.continue();
  });

  try {
    await runSiteCheck(page);
    await fillJerusalemArea(page);
    await fillJerusalemPhrases(page);

    await page.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
    await page.getByText("הבדיקה היומית כבר נוצלה").waitFor({ timeout: 30_000 });
    const err = page.locator(".site-check-error-block").first();
    await err.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    assertHas(await err.innerText(), "בקשו בדיקה ידנית", "manual_btn");

    await err.screenshot({ path: join(OUT, "PR35_visibility_quota_he_mobile.png") });

    await page.getByRole("button", { name: "בקשו בדיקה ידנית" }).click();
    await page.locator(".site-check-offer--in-report, .site-check-offer").first().waitFor({ timeout: 15_000 });
    const hidden = await page.locator('input[name="message"]').inputValue();
    assertHas(hidden, "express-hovalot.co.il", "lead_url");
    assertHas(hidden, TRACKING_PHRASES[0], "lead_phrase_1");
    assertHas(hidden, TRACKING_PHRASES[1], "lead_phrase_2");
    report.asserts.push("manual_lead_prefill");
  } finally {
    await context.close();
  }
}

try {
  await runFullReportFlow();
  await runQuotaManualFlow();
  writeFileSync(join(OUT, "PR35_QA_REPORT.json"), JSON.stringify(report, null, 2));
  console.log("OK", report.asserts.join(", "));
  console.log("API", JSON.stringify(report.api));
} catch (e) {
  writeFileSync(join(OUT, "PR35_QA_REPORT.json"), JSON.stringify({ ...report, error: String(e) }, null, 2));
  throw e;
} finally {
  await browser.close();
}