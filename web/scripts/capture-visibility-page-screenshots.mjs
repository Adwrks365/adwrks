/**
 * Capture full-page screenshots for visibility check UI polish (HE + EN, desktop + mobile).
 * Usage: SITE_CHECK_BASE=http://localhost:3107 node scripts/capture-visibility-page-screenshots.mjs
 */
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "..", "migration-audit", "site-check", "screenshots-visibility-ui-polish");
mkdirSync(OUT, { recursive: true });

const BASE = (process.env.SITE_CHECK_BASE ?? "http://localhost:3107").replace(/\/$/, "");
const pages = [
  { slug: "%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8", tag: "he" },
  { slug: "en/website-check", tag: "en" },
];

const browser = await chromium.launch();
for (const { slug, tag } of pages) {
  const url = `${BASE}/${slug}`;
  for (const [name, viewport] of [
    ["desktop", { width: 1280, height: 900 }],
    ["mobile", { width: 390, height: 844 }],
  ]) {
    const page = await browser.newPage({ viewport });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.screenshot({
      path: join(OUT, `${tag}-${name}-after.png`),
      fullPage: true,
    });
    await page.close();
  }
}
await browser.close();
console.log("Wrote screenshots to", OUT);