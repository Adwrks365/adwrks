/**
 * Preview E2E when logged into Vercel SSO in Chromium (or set VERCEL_AUTOMATION_BYPASS_SECRET).
 * PREVIEW_BASE=https://adwrks-1ztifuccp-adwrks.vercel.app
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.PREVIEW_BASE ?? "").replace(/\/$/, "");
const BYPASS = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();

if (!BASE) {
  console.error("Set PREVIEW_BASE");
  process.exit(1);
}

const extraHeaders = BYPASS
  ? { "x-vercel-protection-bypass": BYPASS, "x-vercel-set-bypass-cookie": "true" }
  : {};

const { chromium, devices } = await import("playwright");
const browser = await chromium.launch({ headless: false, channel: "chrome" }).catch(() => chromium.launch({ headless: false }));
const context = await browser.newContext({
  ...devices["iPhone 13"],
  locale: "he-IL",
  extraHTTPHeaders: extraHeaders,
});
const page = await context.newPage();
const report = { at: new Date().toISOString(), base: BASE, bypass: Boolean(BYPASS) };

await page.addInitScript(() => {
  window.__leadSubmitEvents = [];
  const push = window.dataLayer?.push?.bind(window.dataLayer);
  if (push) {
    window.dataLayer.push = function (...args) {
      for (const a of args) {
        if (a?.event === "lead_submit") window.__leadSubmitEvents.push(a);
      }
      return push(...args);
    };
  }
});

try {
  const res = await page.goto(`${BASE}/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/`, {
    waitUntil: "domcontentloaded",
    timeout: 120_000,
  });
  report.pageStatus = res?.status();
  report.pageUrl = page.url();
  if (page.url().includes("vercel.com/login")) {
    report.blocked = "vercel_sso";
    console.log(JSON.stringify(report, null, 2));
    console.error("Log into Vercel in the opened browser, then re-run this script.");
    await page.pause();
  }

  const btn = page.getByRole("button", { name: /מסכים|Approve/i });
  if (await btn.isVisible().catch(() => false)) await btn.click();

  await page.locator("#site-check-url").fill("menofeyhasdai.co.il");
  await page.locator(".site-check-url-btn").click();
  await page.locator(".site-check-report-body").waitFor({ timeout: 300_000 });

  report.googleOrganic = await page.locator(".site-check-google-organic-list li").allTextContents().catch(() => []);
  report.aiQueries = await page.locator(".site-check-ai-query-item summary").allTextContents().catch(() => []);
  report.citations = await page.locator(".site-check-ai-citations a").allTextContents().catch(() => []);
  report.quotaLine = await page.locator(".site-check-visibility-quota").textContent().catch(() => null);
  report.insight = await page.locator(".site-check-insight-headline").first().textContent();

  await page.locator(".site-check-what-checked summary").click();
  await page.locator("#site-check-name-in").fill("Preview QA Visibility");
  await page.locator("#site-check-phone-in").fill("0500000001");
  await page.locator("#site-check-privacy-in").check();
  await page.locator(".site-check-offer-submit").click();
  await page.waitForTimeout(5000);
  report.leadSuccess = await page.locator(".site-check-success").isVisible().catch(() => false);
  report.leadSubmitCount = await page.evaluate(() => window.__leadSubmitEvents?.length ?? 0);

  const shot = join(OUT, "PREVIEW_HASDAI_LIVE_REPORT.png");
  await page.locator("#site-check-results").screenshot({ path: shot, fullPage: true });
  report.screenshot = shot;

  report.quotaProbe = await page.evaluate(async () => {
    const scan = await fetch("/api/site-check/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://menofeyhasdai.co.il/", locale: "he" }),
    });
    const scanJson = await scan.json();
    if (!scanJson.ok) return { scanOk: false, status: scan.status };
    const vis = await fetch("/api/business-visibility/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: "he", siteReport: scanJson, profile: scanJson.businessProfile }),
    });
    const visJson = await vis.json();
    return { status: vis.status, message: visJson.message, checkId: visJson.checkId };
  });
} catch (e) {
  report.error = String(e.message || e);
}

writeFileSync(join(OUT, "PREVIEW_E2E.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();