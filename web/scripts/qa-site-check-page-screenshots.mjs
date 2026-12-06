/**
 * Full-page screenshots for site-check marketing QA (local server).
 * Usage: node scripts/qa-site-check-page-screenshots.mjs [baseUrl]
 */
import { mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3105";
const outDir = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/site-check/screenshots-pr60-final");
await mkdir(outDir, { recursive: true });

const cases = [
  { name: "he-desktop", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", width: 1440, height: 900 },
  { name: "he-mobile", path: "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/", width: 390, height: 844 },
  { name: "en-desktop", path: "/en/website-check/", width: 1440, height: 900 },
  { name: "en-mobile", path: "/en/website-check/", width: 390, height: 844 },
];

const browser = await chromium.launch();
for (const c of cases) {
  const page = await browser.newPage({ viewport: { width: c.width, height: c.height } });
  await page.goto(`${base}${c.path}`, { waitUntil: "networkidle", timeout: 60_000 });
  const overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  const h1Count = await page.locator("h1").count();
  await page.screenshot({
    path: join(outDir, `${c.name}-full.png`),
    fullPage: true,
  });
  console.log(JSON.stringify({ ...c, h1Count, horizontalOverflow: overflowX }));
  await page.close();
}
await browser.close();
console.log(`Wrote ${cases.length} screenshots to ${outDir}`);