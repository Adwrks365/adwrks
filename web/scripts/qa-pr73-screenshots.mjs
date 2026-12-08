/**
 * Capture PR #73 tool pages (desktop + mobile). Requires playwright + running server.
 * QA_BASE_URL=http://127.0.0.1:3458 node scripts/qa-pr73-screenshots.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const OUT = path.join(process.cwd(), "..", "migration-audit", "site-check", "pr73-screenshots");

const PAGES = [
  { file: "hub-he-desktop", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", mobile: false },
  { file: "hub-en-desktop", path: "/en/tools/", mobile: false },
  { file: "hub-he-mobile", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", mobile: true },
  { file: "speed-he-desktop", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%94%D7%99%D7%A8%D7%95%D7%AA-%D7%90%D7%AA%D7%A8/", mobile: false },
  { file: "roi-he-desktop", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roi/", mobile: false },
  { file: "speed-he-mobile", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%94%D7%99%D7%A8%D7%95%D7%AA-%D7%90%D7%AA%D7%A8/", mobile: true },
  { file: "roi-he-mobile", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roi/", mobile: true },
  { file: "speed-en-desktop", path: "/en/tools/website-speed-test/", mobile: false },
  { file: "mega-menu-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/", mobile: false, menu: true },
];

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
for (const spec of PAGES) {
  const context = await browser.newContext({
    viewport: spec.mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    locale: spec.path.startsWith("/en") ? "en-US" : "he-IL",
  });
  const page = await context.newPage();
  await page.goto(`${BASE}${spec.path}`, { waitUntil: "networkidle" });
  if (spec.menu) {
    const toolsBtn = page.getByRole("button", { name: /כלי בדיקה|Tools/i }).first();
    if (await toolsBtn.count()) await toolsBtn.click();
  }
  await page.screenshot({ path: path.join(OUT, `${spec.file}.png`), fullPage: true });
  await context.close();
  console.log("SHOT", spec.file);
}
await browser.close();
console.log("PR73_SCREENSHOTS_OK", OUT);