/**
 * QA Tel Aviv pilot on Vercel Preview — no form submits, no prod.
 * npx tsx scripts/qa-tel-aviv-pilot-preview.mjs
 */
import { chromium, devices } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCATION_ROUTES } from "../src/lib/pages/locations/paths.ts";
import { LOCATION_HE } from "../src/lib/pages/locations/copy-he.ts";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3456";
const PROD = "https://adwrks.co.il";
const TA_PATH = "/סוכנות-שיווק-דיגיטלי-בתל-אביב/";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/tel-aviv-pilot-qa");

const REGRESSION_CITIES = [
  { id: "haifa", path: "/סוכנות-שיווק-דיגיטלי-בחיפה/" },
  { id: "jerusalem", path: "/סוכנות-שיווק-דיגיטלי-בירושלים/" },
  { id: "karmiel", path: "/סוכנות-פרסום-שיווק-בכרמיאל/" },
];

const INTERNAL_LINKS = [
  "/google-ads/",
  "/seo/",
  "/seo-2026-ai-answers/",
  "/social-media-management/",
  "/website-building/",
  "/מחירון-שיווק-דיגיטלי/",
  "/בדיקת-אתר/",
  "/about-us/",
  "/כוחם-של-ביקורות-והמלצות/",
];

async function extractHead(page) {
  return page.evaluate(() => {
    const title = document.title;
    const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";
    const h1 = document.querySelector("h1")?.textContent?.trim() ?? "";
    const h2s = [...document.querySelectorAll("h2")].map((el) => el.textContent?.trim() ?? "");
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent);
    const bodyText = document.body?.innerText ?? "";
    const telAvivCount = (bodyText.match(/תל אביב/g) ?? []).length;
    const keywordCounts = {
      "תל אביב": telAvivCount,
      "שיווק דיגיטלי": (bodyText.match(/שיווק דיגיטלי/g) ?? []).length,
      "מחירים תחרותיים": (bodyText.match(/מחירים תחרותיים/g) ?? []).length,
    };
    return { title, desc, canonical, h1, h2Count: h2s.length, h2s, ldCount: ld.length, ld, keywordCounts, bodyLen: bodyText.length };
  });
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const report = { baseUrl: BASE, paths: {}, links: [], regression: [], notes: [] };

  const browser = await chromium.launch();

  // Desktop 1440
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dPage = await dCtx.newPage();
  await dPage.addInitScript(() => {
    sessionStorage.setItem("adwrks_popup_session_suppressed", "1");
  });
  await dPage.goto(`${BASE}${encodeURI(TA_PATH)}`, { waitUntil: "networkidle", timeout: 120000 });
  const pilot = await dPage.locator(".sp-page--tel-aviv-pilot").count();
  report.paths.telAvivPilot = { hasPilotClass: pilot > 0 };
  await dPage.waitForSelector(".loc-pilot-hero-cta-primary", { timeout: 30000 });
  const heroSiteCheck = await dPage.getByRole("link", { name: /בדקו את האתר/ }).count();
  report.paths.telAvivHero = { siteCheckRemoved: heroSiteCheck === 0 };
  const heroCta = dPage.locator(".loc-pilot-hero .loc-pilot-hero-cta-primary").first();
  if ((await heroCta.count()) > 0) {
    await heroCta.click();
    const dialog = dPage.locator(".contextual-popup-dialog").first();
    await dialog.waitFor({ state: "visible", timeout: 25000 });
    const popupCopy = await dPage.evaluate(() => {
      const headline = document.querySelector(".contextual-popup-dialog--tel-aviv-pilot .contextual-popup-title")?.textContent?.trim() ?? "";
      const desc = document.querySelector(".contextual-popup-dialog--tel-aviv-pilot .contextual-popup-description")?.textContent?.trim() ?? "";
      return { headline, desc };
    });
    report.paths.telAvivPopup = popupCopy;
    await dialog.screenshot({ path: join(OUT, "tel-aviv-pilot-popup-desktop-1440.png") });
    await dPage.locator(".contextual-popup-close").click();
  }
  await dPage.screenshot({ path: join(OUT, "tel-aviv-pilot-desktop-1440.png"), fullPage: true });
  for (const sel of [
    { name: "hero", sel: ".loc-pilot-hero" },
    { name: "trust", sel: ".loc-pilot-trust" },
    { name: "services", sel: ".loc-pilot-section-services" },
    { name: "value", sel: ".loc-pilot-value-section" },
    { name: "contact", sel: ".loc-pilot-section-contact" },
  ]) {
    const loc = dPage.locator(sel.sel);
    if ((await loc.count()) > 0) {
      await loc.screenshot({ path: join(OUT, `tel-aviv-pilot-focus-${sel.name}-1440.png`) });
    }
  }
  for (const w of [1280, 1024, 768, 360]) {
    await dPage.setViewportSize({ width: w, height: 900 });
    await dPage.screenshot({ path: join(OUT, `tel-aviv-pilot-desktop-${w}.png`), fullPage: true });
  }
  report.paths.telAvivPreviewHead = await extractHead(dPage);

  // Link checks on preview (HEAD via fetch from page)
  for (const href of INTERNAL_LINKS) {
    const status = await dPage.evaluate(async (path) => {
      try {
        const r = await fetch(path, { method: "HEAD", redirect: "follow" });
        return r.status;
      } catch {
        return 0;
      }
    }, href);
    report.links.push({ href, status, base: "preview-relative" });
  }

  await dCtx.close();

  // Mobile 390
  const mCtx = await browser.newContext({
    ...devices["iPhone 12"],
    viewport: { width: 390, height: 844 },
  });
  const mPage = await mCtx.newPage();
  await mPage.addInitScript(() => {
    sessionStorage.setItem("adwrks_popup_session_suppressed", "1");
  });
  await mPage.goto(`${BASE}${encodeURI(TA_PATH)}`, { waitUntil: "networkidle", timeout: 120000 });
  await mPage.screenshot({ path: join(OUT, "tel-aviv-pilot-mobile-390.png"), fullPage: true });
  await mPage.locator(".loc-pilot-hero").screenshot({ path: join(OUT, "tel-aviv-pilot-focus-hero-390.png") });
  const mHeroCta = mPage.locator(".loc-pilot-hero-cta-primary").first();
  if ((await mHeroCta.count()) > 0) {
    await mHeroCta.click();
    const mDialog = mPage.locator(".contextual-popup-dialog--tel-aviv-pilot");
    await mDialog.waitFor({ state: "visible", timeout: 15000 });
    await mDialog.screenshot({ path: join(OUT, "tel-aviv-pilot-popup-mobile-390.png") });
    await mPage.locator(".contextual-popup-close").click();
  }
  await mCtx.close();

  // Regression cities — no pilot class
  const rPage = await browser.newPage();
  for (const city of REGRESSION_CITIES) {
    await rPage.goto(`${BASE}${encodeURI(city.path)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const pilotOn = (await rPage.locator(".sp-page--tel-aviv-pilot").count()) > 0;
    const h1 = (await rPage.locator("h1").first().textContent({ timeout: 60000 }))?.trim();
    const expected = LOCATION_HE[city.id]?.h1;
    report.regression.push({
      id: city.id,
      pilotLayout: pilotOn,
      h1,
      expectedH1: expected,
      h1Match: h1 === expected,
    });
  }
  await rPage.close();

  // Prod baseline head (before) for comparison note
  const pPage = await browser.newPage();
  await pPage.goto(`${PROD}${encodeURI(TA_PATH)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  report.paths.telAvivProdHead = await extractHead(pPage);
  report.paths.telAvivProdHead.hasPilotClass = (await pPage.locator(".sp-page--tel-aviv-pilot").count()) > 0;
  await pPage.screenshot({ path: join(OUT, "tel-aviv-prod-baseline-desktop.png"), fullPage: true });
  await pPage.close();

  await browser.close();

  writeFileSync(join(OUT, "qa-report.json"), JSON.stringify(report, null, 2), "utf8");
  console.log(JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});