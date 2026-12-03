/**
 * PR #48 mock visual QA — report page + email HTML, desktop + mobile screenshots.
 * Requires: dev server at QA_BASE_URL (fixture page enabled on non-prod).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";
import { chromium, devices } from "playwright";

const root = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(root, "..");
const OUT = path.resolve(webRoot, "../migration-audit/site-check/qa-pr48");
const BASE = (process.env.QA_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

fs.mkdirSync(OUT, { recursive: true });

async function screenshot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
}

async function captureReport(browser, locale, mode, device) {
  const ctx = await browser.newContext(device ?? {});
  const page = await ctx.newPage();
  try {
    const reportPath = locale === "en" ? "/en/visibility-mock-report/" : "/visibility-mock-report/";
    await page.goto(`${BASE}${reportPath}`, {
      waitUntil: "domcontentloaded",
      timeout: 120_000,
    });
    await page.locator(".site-check-visibility-stack").waitFor({ state: "visible", timeout: 60_000 });
    const profiles = page.getByRole("button", { name: locale === "en" ? /web presence/i : /נוכחות/ });
    if ((await profiles.count()) > 0) await profiles.first().click();
    await screenshot(page, `report-${locale}-${mode}.png`);
  } finally {
    await ctx.close();
  }
}

async function captureEmail(browser, locale, mode, device) {
  const file = path.join(OUT, `email-${locale}.html`);
  const ctx = await browser.newContext(device ?? {});
  const page = await ctx.newPage();
  try {
    await page.goto(`file://${file.replace(/\\/g, "/")}`, { waitUntil: "load" });
    await screenshot(page, `email-${locale}-${mode}.png`);
  } finally {
    await ctx.close();
  }
}

async function main() {
  execSync("npx tsx scripts/qa-pr48-generate-email-html.mjs", { stdio: "inherit", cwd: webRoot });
  const browser = await chromium.launch();
  for (const locale of ["he", "en"]) {
    await captureReport(browser, locale, "desktop", {});
    await captureReport(browser, locale, "mobile", devices["Pixel 5"]);
    await captureEmail(browser, locale, "desktop", {});
    await captureEmail(browser, locale, "mobile", devices["Pixel 5"]);
  }
  await browser.close();
  fs.writeFileSync(
    path.join(OUT, "summary.json"),
    JSON.stringify({ at: new Date().toISOString(), base: BASE, out: OUT }, null, 2),
  );
  console.log("Wrote QA screenshots to", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});