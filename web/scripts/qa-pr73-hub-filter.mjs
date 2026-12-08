/**
 * Tools hub category filter — client-side only, links remain in DOM.
 * QA_BASE_URL=... node scripts/qa-pr73-hub-filter.mjs
 */
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3466";
const path = "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, locale: "he-IL" });
await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });

const allVisible = await page.locator(".tools-hub-catalog-item:not([hidden])").count();
if (allVisible !== 3) {
  console.error("FILTER_FAIL default visible", allVisible);
  process.exit(1);
}

const chips = page.locator(".tools-hub-filter-chip");
const calcChip = chips.filter({ hasText: "מחשבונים" });
await calcChip.click();
const calcVisible = await page.locator(".tools-hub-catalog-item:not([hidden])").count();
if (calcVisible !== 1) {
  console.error("FILTER_FAIL calculators", calcVisible);
  process.exit(1);
}

const allChip = chips.filter({ hasText: "כל הכלים" });
await allChip.click();
const again = await page.locator(".tools-hub-catalog-item:not([hidden])").count();
if (again !== 3) {
  console.error("FILTER_FAIL reset", again);
  process.exit(1);
}

const links = await page.locator(".tools-hub-product-cta").count();
if (links < 3) {
  console.error("FILTER_FAIL cta links", links);
  process.exit(1);
}

await browser.close();
console.log("PR73_HUB_FILTER_OK");