/**
 * Visual QA for public /report/audit/[token]/ styling (Playwright).
 *
 * Prereq: server with PROFESSIONAL_AUDIT_QA_FIXTURE=1 (never on Vercel production).
 *   cd web && set PROFESSIONAL_AUDIT_QA_FIXTURE=1&& npm run build && npm run start
 * Usage:
 *   BASE=http://127.0.0.1:3000 node scripts/qa-public-report-visual.mjs
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE ?? "http://127.0.0.1:3000";
const TOKEN = "qa-visual-fixture-not-for-production";
const outDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../migration-audit/site-check/pr85-qa/public-report-visual",
);

const { chromium } = await import("playwright");

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ locale: "he-IL" });
const page = await context.newPage();

const url = `${BASE}/report/audit/${TOKEN}/`;
const res = await page.goto(url, { waitUntil: "networkidle" });
if (!res || res.status() !== 200) {
  console.error("FAIL expected 200 fixture page", res?.status());
  process.exit(1);
}

await page.waitForSelector(".admin-audit-kpi-card", { timeout: 30_000 });

const fontFamily = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
if (!/heebo/i.test(fontFamily)) {
  console.error("FAIL body font missing Heebo", fontFamily);
  process.exit(1);
}

const kpiCard = await page.locator(".admin-audit-kpi-card").first();
const bg = await kpiCard.evaluate((el) => getComputedStyle(el).backgroundColor);
if (bg === "rgba(0, 0, 0, 0)" || bg === "transparent") {
  console.warn("WARN KPI card background may be unstyled", bg);
}

await page.setViewportSize({ width: 1280, height: 900 });
await page.screenshot({ path: path.join(outDir, "public-report-desktop.png"), fullPage: true });

await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: path.join(outDir, "public-report-mobile.png"), fullPage: true });

const badRes = await page.goto(`${BASE}/report/audit/not-a-real-token-000000000000000000000000/`, {
  waitUntil: "domcontentloaded",
});
if (!badRes || badRes.status() !== 404) {
  console.error("FAIL invalid token should return HTTP 404", badRes?.status());
  process.exit(1);
}

await browser.close();
console.log("QA_PUBLIC_REPORT_VISUAL_OK", { outDir, url });