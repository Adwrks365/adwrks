/**
 * Tools hub layout screenshots (HE + EN, desktop/tablet/mobile).
 * QA_BASE_URL=http://127.0.0.1:PORT node scripts/qa-pr73-hub-screenshots.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3463";
const OUT = path.join(process.cwd(), "..", "migration-audit", "site-check", "pr73-screenshots");

const SPECS = [
  { file: "hub-he-1440", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", width: 1440, height: 900, locale: "he-IL" },
  { file: "hub-he-768", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", width: 768, height: 1024, locale: "he-IL" },
  { file: "hub-he-390", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", width: 390, height: 844, locale: "he-IL" },
  { file: "hub-en-1440", path: "/en/tools/", width: 1440, height: 900, locale: "en-US" },
  { file: "hub-en-768", path: "/en/tools/", width: 768, height: 1024, locale: "en-US" },
  { file: "hub-en-390", path: "/en/tools/", width: 390, height: 844, locale: "en-US" },
];

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
for (const spec of SPECS) {
  const context = await browser.newContext({
    viewport: { width: spec.width, height: spec.height },
    locale: spec.locale,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}${spec.path}`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(OUT, `${spec.file}.png`), fullPage: true });
  await context.close();
  console.log("SHOT", spec.file);
}
await browser.close();
console.log("PR73_HUB_SCREENSHOTS_OK", OUT);