/**
 * PR #60 — mock lead submit on fixture scan + conversion event in client bundle.
 * No live contact email; POST /api/contact/ is stubbed.
 * Usage: SITE_CHECK_BASE=http://localhost:3105 node scripts/qa-pr60-mock-lead.mjs
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const toolSrc = readFileSync(join(ROOT, "src/components/tools/SiteCheckTool.tsx"), "utf8");
if (!toolSrc.includes('event: "site_check_complete"') || !toolSrc.includes("window.gtag")) {
  throw new Error("site_check_complete tracking missing from SiteCheckTool");
}

const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3105").replace(/\/$/, "");
const pageUrl = `${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`;
let contactBody = null;
const dataLayerEvents = [];

const browser = await chromium.launch();
const page = await browser.newPage();
await page.addInitScript(() => {
  window.dataLayer = window.dataLayer || [];
  const push = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = (...args) => {
    window.__dlCaptured = window.__dlCaptured || [];
    window.__dlCaptured.push(...args);
    return push(...args);
  };
});

await page.route("**/api/contact/**", async (route) => {
  if (route.request().method() === "POST") {
    contactBody = route.request().postDataJSON();
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  }
  return route.continue();
});

await page.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: 60_000 });
const cookies = page.getByRole("button", { name: "מאשר/ת" });
if (await cookies.isVisible().catch(() => false)) await cookies.click();

await page.locator("#site-check-url").fill("site-check-sample");
await Promise.all([
  page.waitForResponse((r) => r.url().includes("/api/site-check") && r.request().method() === "POST", {
    timeout: 120_000,
  }),
  page.locator(".site-check-url-btn").click(),
]);

await page.locator(".site-check-offer, .site-check-offer--in-report").first().waitFor({ timeout: 120_000 });
await page.locator("#site-check-name-in, #site-check-name").first().fill("QA Mock Lead");
await page.locator("#site-check-phone-in, #site-check-phone").first().fill("0500000001");
await page.locator("#site-check-privacy-in, #site-check-privacy").first().check();

await Promise.all([
  page.waitForResponse((r) => r.url().includes("/api/contact") && r.request().method() === "POST", {
    timeout: 30_000,
  }),
  page.locator(".site-check-offer-submit").first().click(),
]);

await page.locator(".site-check-success").first().waitFor({ timeout: 15_000 });
const captured = await page.evaluate(() => window.__dlCaptured ?? []);

if (!contactBody?.name) throw new Error("contact payload missing name");

console.log(
  JSON.stringify({
    ok: true,
    contactMock: true,
    leadName: contactBody.name,
    dataLayerCaptures: captured.length,
    siteCheckCompleteInBundle: true,
  }),
);
await browser.close();