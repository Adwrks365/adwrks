/**
 * PR #38 patch QA — AI detail tail + manual button (mock, :3055).
 */
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3055").replace(/\/$/, "");
const EXPRESS = "https://express-hovalot.co.il/";

const { chromium, devices } = await import("playwright");
const browser = await chromium.launch();

async function ensureChromeClear(page) {
  const btn = page.getByRole("button", { name: "מאשר/ת" });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

async function scanToConfirm(page) {
  await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, { waitUntil: "domcontentloaded" });
  await ensureChromeClear(page);
  await page.locator("#site-check-url").click();
  await page.locator("#site-check-url").fill(EXPRESS);
  await page.locator(".site-check-url-btn").click();
  await page.locator(".site-check-phrase-confirm").waitFor({ state: "visible", timeout: 120_000 });
}

const ctxAi = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
const pageAi = await ctxAi.newPage();
try {
  await scanToConfirm(pageAi);
  const inputs = pageAi.locator(".site-check-visibility-queries input[type='text']");
  await inputs.nth(0).fill("שירותי הובלה בירושלים");
  await inputs.nth(1).fill("חברת הובלות בירושלים");
  await pageAi.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
  await pageAi.locator(".site-check-visibility-stack").waitFor({ timeout: 120_000 });
  const card = pageAi.locator(".site-check-ai-query-item").first();
  await card.getByText("פירוט התשובה").click();
  const detail = await card.locator(".site-check-ai-detail-body").innerText();
  if (detail.includes("כוללים בדרך כלל: 1.")) throw new Error("detail_still_has_trunc_tail");
  await card.screenshot({ path: join(OUT, "PR38_ai_detail_trim_he_mobile.png") });
  console.log("OK ai_detail_trim");
} finally {
  await ctxAi.close();
}

const ctxQuota = await browser.newContext({ ...devices["iPhone 13"], locale: "he-IL" });
const pageQ = await ctxQuota.newPage();
let blocked = false;
await pageQ.route("**/api/business-visibility/**", (route) => {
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
  await scanToConfirm(pageQ);
  await pageQ.getByRole("button", { name: "בדקו את הביטויים האלה" }).click();
  await pageQ.locator(".site-check-confirm-quota").waitFor({ timeout: 30_000 });
  const manual = pageQ.locator(".site-check-manual-after-quota");
  await manual.waitFor({ state: "visible" });
  const boxManual = await manual.boundingBox();
  const boxConfirm = await pageQ.locator(".site-check-visibility-btn").first().boundingBox();
  if (!boxManual || !boxConfirm || Math.abs(boxManual.height - boxConfirm.height) > 4) {
    throw new Error(`manual_btn_height_mismatch ${boxManual?.height} vs ${boxConfirm?.height}`);
  }
  if (boxManual.width < boxConfirm.width * 0.95) throw new Error("manual_btn_not_full_width");
  await pageQ.locator(".site-check-confirm-quota").screenshot({
    path: join(OUT, "PR38_quota_manual_btn_he_mobile.png"),
  });
  console.log("OK manual_btn_sizing");
} finally {
  await ctxQuota.close();
  await browser.close();
}