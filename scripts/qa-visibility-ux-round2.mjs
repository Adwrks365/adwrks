/**
 * Visibility UX round 2 — mock only.
 *
 * Dev env:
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
const TRACKING = ["שירותי הובלה בירושלים", "חברת הובלות בירושלים"];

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

async function runSiteCheck(page) {
  await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, {
    waitUntil: "domcontentloaded",
    timeout: 60_000,
  });
  await ensureChromeClear(page);
  await page.locator("#site-check-url").fill(EXPRESS);
  await Promise.all([
    page.waitForResponse((r) => r.url().includes("/api/site-check") && r.request().method() === "POST", {
      timeout: 120_000,
    }),
    page.locator(".site-check-url-btn").click(),
  ]);
  await page.locator(".site-check-phrase-confirm").waitFor({ state: "visible", timeout: 120_000 });
}

async function fillConfirm(page) {
  await page.locator('.site-check-profile-grid label:has(span:text("אזור פעילות העסק")) input').fill("ירושלים");
  await page.locator(".site-check-search-location-select").selectOption({ label: "ירושלים" });
  const inputs = page.locator(".site-check-visibility-queries input[type='text']");
  await inputs.nth(0).fill(TRACKING[0]);
  await inputs.nth(1).fill(TRACKING[1]);
}

async function flowConfirmScreenshots() {
  for (const [name, device] of [
    ["PR36_visibility_confirm_he_mobile", devices["iPhone 13"]],
    ["PR36_visibility_confirm_he_desktop", null],
  ]) {
    const context = await browser.newContext(
      device ? { ...device, locale: "he-IL" } : { viewport: { width: 1280, height: 900 }, locale: "he-IL" },
    );
    const page = await context.newPage();
    try {
      await runSiteCheck(page);
      const nameInput = page.locator('.site-check-profile-grid label:has(span:text("שם העסק")) input');
      const nameVal = await nameInput.inputValue();
      assertHas(nameVal, "אקספרס הובלות", `express_name_${name}`);
      await fillConfirm(page);
      assertHas(await page.locator(".site-check-phrase-confirm").innerText(), "מאיפה לבדוק", `search_from_${name}`);
      await page.locator(".site-check-visibility-btn").waitFor({ state: "visible" });
      await page.screenshot({ path: join(OUT, `${name}.png`), fullPage: true });
    } finally {
      await context.close();
    }
  }
}

async function flowAiCard() {
  const context = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
  const page = await context.newPage();
  try {
    await runSiteCheck(page);
    await fillConfirm(page);
    await page.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
    await page.locator(".site-check-visibility-stack").waitFor({ timeout: 120_000 });
    const card = page.locator(".site-check-ai-query-item").first();
    const teaser = await card.innerText();
    assertNot(teaser, "###", "no_md_heading");
    assertNot(teaser, "**", "no_md_bold");
    assertNot(teaser, "כוללים בדרך כלל: 1.", "no_trunc_list");
    assertNot(teaser, "%D7", "no_encoded_url_teaser");
    assertHas(teaser, "הובלות דירה", "ai_teaser_sentence");
    await card.getByText("פירוט התשובה").click();
    const detail = await card.locator(".site-check-ai-detail-body").innerText().catch(() => "");
    assertNot(detail, "%D7", "no_encoded_url_detail");
    await expectSourceButton(page, card);
    await card.screenshot({ path: join(OUT, "PR36_visibility_ai_he_mobile.png") });
  } finally {
    await context.close();
  }
}

async function expectSourceButton(page, card) {
  const src = card.locator(".site-check-ai-source-btn");
  await src.first().waitFor({ state: "visible" });
  assertHas(await src.first().innerText(), "הובלות", "source_label");
}

async function flowQuotaManual() {
  const context = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
  const page = await context.newPage();
  let visBlocked = false;
  await page.route("**/api/business-visibility/**", (route) => {
    if (route.request().method() === "POST" && !visBlocked) {
      visBlocked = true;
      return route.fulfill({
        status: 429,
        contentType: "application/json",
        body: JSON.stringify({ ok: false, message: "daily_limit", limit: 1, remaining: 0 }),
      });
    }
    return route.continue();
  });
  let leadBody = null;
  await page.route("**/api/contact/**", (route) => {
    if (route.request().method() === "POST") {
      leadBody = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
    }
    return route.continue();
  });

  try {
    await runSiteCheck(page);
    await fillConfirm(page);
    await page.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
    await page.locator(".site-check-confirm-quota").waitFor({ timeout: 30_000 });
    assertHas(await page.locator(".site-check-phrase-confirm").innerText(), TRACKING[0], "quota_phrase_kept");
    await page.getByRole("button", { name: "בקשו בדיקה ידנית" }).first().click();
    await page.getByRole("heading", { name: "רוצים שנבדוק את הנראות שלכם ידנית?" }).waitFor({
      timeout: 15_000,
    });
    await page.screenshot({ path: join(OUT, "PR36_visibility_manual_he_mobile.png"), fullPage: true });
    await page.locator('input[name="name"]').fill("QA בדיקה");
    await page.locator('input[name="phone"]').fill("0500000000");
    await page.locator('input[name="privacyConsent"]').check();
  await Promise.all([
      page.waitForResponse((r) => r.url().includes("/api/contact") && r.request().method() === "POST", {
        timeout: 30_000,
      }),
      page.locator(".site-check-offer-submit").click(),
    ]);
    const msg = String(leadBody?.message ?? "");
    assertHas(msg, "express-hovalot", "lead_domain");
    assertHas(msg, TRACKING[0], "lead_phrase");
    report.asserts.push("contact_mock_ok");
  } finally {
    await context.close();
  }
}

try {
  await flowConfirmScreenshots();
  await flowAiCard();
  await flowQuotaManual();
  writeFileSync(join(OUT, "PR36_QA_REPORT.json"), JSON.stringify(report, null, 2));
  console.log("OK", report.asserts.join(", "));
} catch (e) {
  writeFileSync(join(OUT, "PR36_QA_REPORT.json"), JSON.stringify({ ...report, error: String(e) }, null, 2));
  throw e;
} finally {
  await browser.close();
}