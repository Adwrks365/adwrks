/**
 * Step-2 confirm + site health screenshots (mock demo scan, no paid APIs).
 * Requires: SITE_CHECK_DEMO_SCENARIO=sov_spa, sov-spa.co.il URL triggers SOV demo report.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const root = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(root, "..");
const OUT = path.resolve(webRoot, "../migration-audit/site-check/qa-visibility-step2");
const BASE = (process.env.QA_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

const SITE_CHECK_HE = `${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`;
const SITE_CHECK_EN = `${BASE}/en/website-check/`;
const DEMO_URL = process.env.DEMO_URL ?? "https://adwrks.co.il/";

fs.mkdirSync(OUT, { recursive: true });

async function dismissCookies(page) {
  for (const label of [/אני מסכים/i, /Accept all/i, /Accept cookies/i, /מסכים/i]) {
    const btn = page.getByRole("button", { name: label });
    if (await btn.first().isVisible().catch(() => false)) {
      await btn.first().click().catch(() => {});
      await page.waitForTimeout(400);
      return;
    }
  }
}

async function main() {
  const targets = process.env.QA_SCAN_URLS
    ? process.env.QA_SCAN_URLS.split(",").map((u) => u.trim()).filter(Boolean)
    : [DEMO_URL];
  const locales =
    process.env.QA_LOCALES === "he"
      ? [["he", SITE_CHECK_HE]]
      : [
          ["he", SITE_CHECK_HE],
          ["en", SITE_CHECK_EN],
        ];
  const browser = await chromium.launch();
  for (const scanUrl of targets) {
    const slug = scanUrl.replace(/^https?:\/\//, "").replace(/[^\w.-]+/g, "_").slice(0, 40);
    for (const [locale, pageUrl] of locales) {
      await captureWithDemo(browser, locale, "desktop", {}, pageUrl, scanUrl, slug);
      await captureWithDemo(browser, locale, "mobile", devices["Pixel 5"], pageUrl, scanUrl, slug);
    }
  }
  await browser.close();
  fs.writeFileSync(
    path.join(OUT, "summary.json"),
    JSON.stringify({ at: new Date().toISOString(), base: BASE, targets }, null, 2),
  );
  console.log("Wrote step-2 QA screenshots to", OUT);
}

async function captureWithDemo(browser, locale, mode, device, siteCheckUrl, demoUrl, slug) {
  const ctx = await browser.newContext(device ?? {});
  const page = await ctx.newPage();
  try {
    await page.goto(siteCheckUrl, { waitUntil: "domcontentloaded", timeout: 120_000 });
    await dismissCookies(page);
    const input = page.locator(".site-check-url-form input[type='url'], .site-check-url-form input[type='text']").first();
    await input.waitFor({ state: "visible", timeout: 60_000 });
    await input.fill(demoUrl);
    await page.locator(".site-check-url-form button[type='submit']").click();
    await page.locator("#site-check-phrase-title").waitFor({ state: "visible", timeout: 240_000 });
    await page.locator(".site-check-step2-panel").first().waitFor({ state: "visible", timeout: 60_000 });
    const prefix = slug ? `${slug}-` : "";
    await page.screenshot({ path: path.join(OUT, `${prefix}report-${locale}-step2-${mode}.png`), fullPage: true });
    await page.evaluate(() => {
      document.querySelector(".site-check-score")?.scrollIntoView({ behavior: "instant", block: "start" });
    });
    await page.screenshot({ path: path.join(OUT, `${prefix}report-${locale}-health-${mode}.png`), fullPage: false });
  } finally {
    await ctx.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});