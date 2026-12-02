/**
 * PR visibility report clarity — mock only. Dev on SITE_CHECK_BASE (default :3055).
 *
 * BUSINESS_VISIBILITY_DEMO_SCENARIO=express_clarity
 * SITE_CHECK_DEMO_SCENARIO=express_hovalot
 * SEARCH_VISIBILITY_DEMO_SCENARIO=express_hovalot
 * BUSINESS_VISIBILITY_AI_PROVIDER=mock SEARCH_VISIBILITY_PROVIDER=mock
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3055").replace(/\/$/, "");

const EXPRESS = "https://express-hovalot.co.il/";
const { chromium, devices } = await import("playwright");
const browser = await chromium.launch();
const report = { base: BASE, at: new Date().toISOString(), asserts: [] };

async function acceptCookies(page) {
  const btn = page.getByRole("button", { name: "מאשר/ת" });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

function assertHas(text, needle, id) {
  if (!text.includes(needle)) throw new Error(`assert_${id}`);
  report.asserts.push(id);
}

const context = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
const page = await context.newPage();
try {
  await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, { waitUntil: "domcontentloaded" });
  await acceptCookies(page);
  await page.locator("#site-check-url").fill(EXPRESS);
  await page.locator(".site-check-url-form").evaluate((f) => f.requestSubmit());
  await page
    .locator("#site-check-results .site-check-running")
    .waitFor({ state: "hidden", timeout: 240_000 })
    .catch(() => undefined);
  await page.locator(".site-check-phrase-confirm").waitFor({ state: "visible", timeout: 120_000 });

  const confirm = page.locator(".site-check-confirm-recap");
  await confirm.waitFor({ state: "visible", timeout: 60000 });
  const recap = await confirm.innerText();
  assertHas(recap, "לפני הבדיקה", "confirm_recap");
  await page.screenshot({ path: join(OUT, "PR33_visibility_confirm_he_mobile.png") });

  await page.locator(".site-check-visibility-btn").click();
  await page.getByText("בודקים איפה העסק מופיע בגוגל ובתשובות AI").waitFor({ timeout: 15000 });
  assertHas(await page.locator(".site-check-running--visibility").innerText(), "עשויה להימשך", "running_eta");

  await page.getByText("תוצאות בגוגל").waitFor({ timeout: 120000 });
  const body = await page.locator(".site-check-visibility-stack").innerText();
  assertHas(body, "מיקום החיפוש שנבדק", "search_location_label");
  assertHas(body, "עברית", "language_label_he");
  assertHas(body, "מה ה־AI מציע ללקוחות", "discovery_title");
  assertHas(body, "מה ה־AI יודע על העסק", "brand_section");
  assertHas(body, "לא הצלחנו לאמת שהתשובה מתייחסת לעסק שלכם", "brand_not_verified");
  assertHas(body, "מה כדאי לקדם עכשיו", "promote_section");

  await page.screenshot({ path: join(OUT, "PR33_visibility_report_he_mobile.png") });
  writeFileSync(join(OUT, "PR33_QA_REPORT.json"), JSON.stringify(report, null, 2));
  console.log("OK", report.asserts.join(", "));
} finally {
  await context.close();
  await browser.close();
}