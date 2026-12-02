/**
 * Business visibility upgrade — local mock QA (no live providers).
 * Start dev first:
 *   cd web && set BUSINESS_VISIBILITY_AI_PROVIDER=mock&& set SEARCH_VISIBILITY_PROVIDER=mock&& npx next dev -p 3055
 * Optional partial Google mock:
 *   set SEARCH_VISIBILITY_DEMO_SCENARIO=partial
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3055").replace(/\/$/, "");

const { chromium, devices } = await import("playwright");
const iphone = devices["iPhone 13"];
const browser = await chromium.launch();
const report = { base: BASE, at: new Date().toISOString(), flows: [] };

async function acceptCookies(page) {
  const btn = page.getByRole("button", { name: /מאשר|מסכים|Accept|agree/i });
  if (await btn.isVisible().catch(() => false)) await btn.click();
}

async function runFlow(id, path, urlToCheck) {
  const context = await browser.newContext({ ...iphone, locale: "he-IL" });
  const page = await context.newPage();
  const row = { id, path, urlToCheck };
  try {
    await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
    await acceptCookies(page);
    await page.locator("#site-check-url").fill(urlToCheck);
    await page.locator(".site-check-url-btn").click();
    await page
      .locator(".site-check-live--running .site-check-running")
      .waitFor({ state: "hidden", timeout: 240_000 })
      .catch(() => undefined);
    const phraseStep = page.locator(".site-check-phrase-confirm");
    const scanError = page.locator(".site-check-live--error .site-check-alert--error");
    await Promise.race([
      phraseStep.waitFor({ state: "visible", timeout: 120_000 }),
      scanError.waitFor({ state: "visible", timeout: 120_000 }).then(() => {
        throw new Error("scan_failed");
      }),
    ]);
    await page.getByRole("button", { name: /בדקו את הביטויים|Check these phrases/i }).click();
    await page.locator(".site-check-visibility-stack", { hasText: /.+/ }).waitFor({ timeout: 180_000 });
    const shot = join(OUT, `${id}.png`);
    await page.locator("#site-check-results").screenshot({ path: shot });
    row.screenshot = shot;
    row.hasScoreCards = await page.locator(".site-check-visibility-score-cards").isVisible().catch(() => false);
    row.partialNote = await page.locator(".site-check-partial-headline").isVisible().catch(() => false);
  } catch (e) {
    row.error = String(e.message || e);
  }
  report.flows.push(row);
  await context.close();
}

await runFlow("BV_UPGRADE_mobile_full_he", "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", "menofeyhasdai.co.il");
await browser.close();
writeFileSync(join(OUT, "BV_UPGRADE_LOCAL_QA.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));