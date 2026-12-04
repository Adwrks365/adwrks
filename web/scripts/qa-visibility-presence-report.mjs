/**
 * Screenshots visibility mock report (presence + organic disclosure) — no paid APIs.
 * Usage: npm run build && node scripts/qa-visibility-presence-report.mjs
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3000";
const OUT = path.join("..", "migration-audit", "site-check", "qa-visibility-presence");

async function capture(page, locale, name) {
  const prefix = locale === "en" ? "en" : "he";
  const file = path.join(OUT, `visibility-mock-${prefix}-${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log("wrote", file);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const locale of ["he", "en"]) {
    const page = await browser.newPage();
    const reportPath = locale === "en" ? "/en/visibility-mock-report/" : "/visibility-mock-report/";
    await page.goto(`${BASE}${reportPath}`, { waitUntil: "networkidle" });
    await page.waitForSelector("#site-check-visibility-report", { timeout: 60_000 });
    await capture(page, locale, "report-desktop");
    await page.setViewportSize({ width: 390, height: 844 });
    await capture(page, locale, "report-mobile");
    await page.close();
  }
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});