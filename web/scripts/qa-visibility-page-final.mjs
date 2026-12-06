/**
 * Final pre-merge QA for visibility page UI polish.
 * Usage: SITE_CHECK_BASE=http://localhost:3107 node scripts/qa-visibility-page-final.mjs
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3107").replace(/\/$/, "");
const pages = [
  { path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", tag: "he", dir: "rtl" },
  { path: "/en/website-check/", tag: "en", dir: "ltr" },
];
const widths = [320, 390, 768, 1280];

const browser = await chromium.launch();
const results = [];

for (const pageMeta of pages) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${BASE}${pageMeta.path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    const cookies = page.getByRole("button", { name: /מאשר|Accept|accept/i });
    if (await cookies.isVisible().catch(() => false)) await cookies.click();

    const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientW = await page.evaluate(() => document.documentElement.clientWidth);
    assert.ok(scrollW <= clientW + 1, `${pageMeta.tag}@${width}px horizontal overflow ${scrollW} > ${clientW}`);

    const pillars = page.locator(".site-check-marketing-pillar-title");
    const count = await pillars.count();
    assert.equal(count, 3, `${pageMeta.tag} pillars`);
    for (let i = 0; i < count; i++) {
      const text = (await pillars.nth(i).innerText()).trim();
      assert.match(text, /^(SEO|AEO|GEO)/, `${pageMeta.tag} pillar heading ${i}: ${text}`);
    }

    if (width >= 768) {
      const faq = page.locator(".site-check-faq .sp-faq-item").first();
      const summary = faq.locator(".sp-faq-q");
      await summary.focus();
      await page.keyboard.press("Enter");
      assert.ok(await faq.evaluate((el) => el.open), `${pageMeta.tag} FAQ keyboard open`);
    }

    results.push(`${pageMeta.tag}@${width}px ok`);
    await page.close();
  }
}

const flowPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await flowPage.route("**/api/contact/**", async (route) => {
  if (route.request().method() === "POST") {
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  }
  return route.continue();
});

const pageUrl = `${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`;
await flowPage.goto(pageUrl, { waitUntil: "domcontentloaded", timeout: 60_000 });
const cookies = flowPage.getByRole("button", { name: "מאשר/ת" });
if (await cookies.isVisible().catch(() => false)) await cookies.click();

await flowPage.locator("#site-check-url").fill("site-check-sample");
await Promise.all([
  flowPage.waitForResponse((r) => r.url().includes("/api/site-check") && r.request().method() === "POST", {
    timeout: 120_000,
  }),
  flowPage.locator(".site-check-url-btn").click(),
]);

await flowPage.locator(".site-check-offer, .site-check-offer--in-report").first().waitFor({ timeout: 120_000 });

const panel = flowPage.locator(".site-check-panel");
const introTrustVisible = await flowPage.locator(".site-check-hero-trust").isVisible();
assert.equal(introTrustVisible, false, "hero trust hidden during active report");

const workspaceBox = await flowPage.locator(".site-check-workspace").boundingBox();
assert.ok(workspaceBox && workspaceBox.width <= 42 * 16 + 8, "workspace width ~42rem cap");

await flowPage.locator(".site-check-offer, .site-check-offer--in-report").first().waitFor({ timeout: 60_000 });
const submit = flowPage.locator(".site-check-offer-submit").first();
await submit.focus();
const outline = await submit.evaluate((el) => getComputedStyle(el).outlineWidth);
assert.notEqual(outline, "0px", "offer submit focus visible");

results.push("mock-scan-report-layout ok");
await flowPage.close();
await browser.close();

console.log(JSON.stringify({ ok: true, checks: results }));