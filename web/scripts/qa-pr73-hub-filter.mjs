/**
 * Tools hub category filter + catalog/nav/footer parity (catalog-driven counts).
 * Usage: npx tsx scripts/qa-pr73-hub-filter.mjs
 * Env: QA_BASE_URL (default http://127.0.0.1:3458)
 */
import { chromium } from "playwright";
import { liveToolsForHub, liveToolsNavGroups, toolsHubPath } from "../src/lib/tools/catalog.ts";
import { getSiteConfig } from "../src/lib/site.ts";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const HUB_HE = "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/";
const locale = "he";

const live = liveToolsForHub(locale);
const expectedHrefs = new Set(live.map((t) => t.href(locale)));
const hubHref = toolsHubPath(locale);
const allChipLabel = "כל הכלים";
const groups = liveToolsNavGroups(locale);

function fail(msg) {
  console.error("FILTER_FAIL", msg);
  process.exit(1);
}

function countByCategory(category) {
  return live.filter((t) => t.category === category).length;
}

const cfg = getSiteConfig(locale);
const navToolHrefs = cfg.primaryNav
  .flatMap((item) => item.toolGroups ?? [])
  .flatMap((g) => g.items.map((i) => i.href));
const footerToolHrefs = cfg.footerFreeToolLinks.filter((l) => l.href !== hubHref).map((l) => l.href);

for (const href of expectedHrefs) {
  if (!navToolHrefs.includes(href)) fail(`nav missing live tool href ${href}`);
  if (!footerToolHrefs.includes(href)) fail(`footer missing live tool href ${href}`);
}
if (navToolHrefs.length !== live.length) {
  fail(`nav tool count ${navToolHrefs.length} expected ${live.length}`);
}
if (footerToolHrefs.length !== live.length) {
  fail(`footer tool count ${footerToolHrefs.length} expected ${live.length}`);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: "he-IL" });
await page.goto(`${BASE}${HUB_HE}`, { waitUntil: "networkidle" });

const cookie = page.getByRole("button", { name: /מאשר|Accept/i });
if (await cookie.count()) await cookie.first().click({ timeout: 2000 }).catch(() => {});

const totalItems = await page.locator(".tools-hub-catalog-item").count();
if (totalItems !== live.length) {
  fail(`catalog DOM items ${totalItems} expected ${live.length} live (no planned cards)`);
}

const allVisible = await page.locator(".tools-hub-catalog-item:not([hidden])").count();
if (allVisible !== live.length) {
  fail(`default visible ${allVisible} expected ${live.length}`);
}

const chips = page.locator(".tools-hub-filter-chip");
for (const group of groups) {
  const expected = countByCategory(group.id);
  await chips.filter({ hasText: group.label }).click();
  const visible = await page.locator(".tools-hub-catalog-item:not([hidden])").count();
  if (visible !== expected) {
    fail(`category ${group.id} visible ${visible} expected ${expected}`);
  }
  const hidden = await page.locator(".tools-hub-catalog-item[hidden]").count();
  if (hidden !== live.length - expected) {
    fail(`category ${group.id} hidden ${hidden} expected ${live.length - expected}`);
  }
}

await chips.filter({ hasText: allChipLabel }).click();
const again = await page.locator(".tools-hub-catalog-item:not([hidden])").count();
if (again !== live.length) fail(`reset visible ${again}`);

const ctaHrefs = await page.locator("a.tools-hub-product-cta").evaluateAll((els) =>
  els.map((a) => a.getAttribute("href")).filter(Boolean),
);
const ctaSet = new Set(ctaHrefs);
for (const href of expectedHrefs) {
  if (!ctaSet.has(href)) fail(`catalog CTA missing ${href}`);
}
if (ctaSet.size !== expectedHrefs.size) {
  fail(`unique CTA hrefs ${ctaSet.size} expected ${expectedHrefs.size}`);
}

for (const href of expectedHrefs) {
  const res = await page.request.get(`${BASE}${href}`);
  if (res.status() !== 200) fail(`href ${href} status ${res.status()}`);
}

const footerLinks = await page.locator("footer a[href]").evaluateAll((els) =>
  els.map((a) => a.getAttribute("href")).filter(Boolean),
);
for (const href of expectedHrefs) {
  if (!footerLinks.includes(href)) fail(`rendered footer missing ${href}`);
}

await browser.close();
console.log("PR73_HUB_FILTER_OK", { live: live.length, categories: groups.map((g) => g.id).join(",") });