/**
 * Wave 1 location pilot QA — local/preview base URL, no form submits.
 * QA_BASE_URL=http://localhost:3456 npx tsx scripts/qa-wave1-location-pilot.mjs
 */
import { chromium, devices } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { KARMIEL_HE_PATH } from "../src/lib/pages/locations/paths.ts";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";
import { getLocationPilotSeo } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";
import { LOCATION_HE } from "../src/lib/pages/locations/copy-he.ts";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3456";
const PROD_TA = "https://adwrks.co.il/סוכנות-שיווק-דיגיטלי-בתל-אביב/";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/wave1-pilot-qa");

const WAVE1 = [
  { id: "karmiel", path: KARMIEL_HE_PATH },
  { id: "haifa", path: "/סוכנות-שיווק-דיגיטלי-בחיפה/" },
  { id: "netanya", path: "/סוכנות-שיווק-דיגיטלי-בנתניה/" },
  { id: "herzliya", path: "/סוכנות-שיווק-דיגיטלי-בהרצליה/" },
  { id: "jerusalem", path: "/סוכנות-שיווק-דיגיטלי-בירושלים/" },
  { id: "ramat-gan", path: "/סוכנות-שיווק-דיגיטלי-ברמת-גן/" },
];

const REGRESSION_LEGACY = [
  { id: "holon", path: "/סוכנות-שיווק-דיגיטלי-בחולון/" },
  { id: "krayot", path: "/סוכנות-שיווק-דיגיטלי-בקריות/" },
  { id: "north", path: "/סוכנות-שיווק-דיגיטלי-בצפון/" },
  { id: "akko", path: "/סוכנות-שיווק-דיגיטלי-בעכו/" },
];

const VIEWPORTS = [
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1280", width: 1280, height: 900 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-360", width: 360, height: 740 },
];

const POPUP_HEADLINE = "בואו נבנה תוכנית שיווק שמתאימה לעסק שלכם";

async function pageChecks(page) {
  return page.evaluate(() => {
    const hasHorizontalScroll = document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
    const h1Count = document.querySelectorAll("h1").length;
    const hero = document.querySelector(".loc-pilot-hero");
    const breadcrumb = document.querySelector(".loc-pilot-breadcrumb-bar");
    const heroLinks = hero ? [...hero.querySelectorAll("a, button")].map((el) => el.textContent?.trim() ?? "") : [];
    const heroSiteCheck = hero ? (hero.textContent ?? "").includes("בדקו את האתר") : false;
    const pilotClass = document.querySelector(".sp-page--tel-aviv-pilot") !== null;
    const trust = document.querySelector(".loc-pilot-trust") !== null;
    const siteCheckBanner = document.querySelector(".loc-pilot-site-check-banner") !== null;
    const title = document.title;
    const desc = document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "";
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";
    const hreflang = [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => l.getAttribute("hreflang"));
    const h1 = document.querySelector("h1")?.textContent?.trim() ?? "";
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent ?? "");
    const types = ld.flatMap((raw) => {
      try {
        const j = JSON.parse(raw);
        if (Array.isArray(j)) return j.map((x) => x["@type"]);
        return j["@type"] ? [j["@type"]] : [];
      } catch {
        return [];
      }
    });
    return {
      hasHorizontalScroll,
      h1Count,
      heroSiteCheck,
      heroCtaCount: heroLinks.filter((t) => t.includes("ייעוץ") || t.includes("05")).length,
      pilotClass,
      trust,
      siteCheckBanner,
      title,
      desc,
      canonical,
      hreflang,
      h1,
      schemaTypes: types,
    };
  });
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const report = { baseUrl: BASE, wave1: {}, regression: {}, telAvivProd: null, failures: [] };

  for (const city of WAVE1) {
    const content = getLocationPilotPageContent(city.id);
    const seo = getLocationPilotSeo(city.id);
    report.wave1[city.id] = {
      path: city.path,
      expected: {
        h1: content?.hero.h1,
        title: seo?.title,
        description: seo?.description,
        legacyH1: LOCATION_HE[city.id]?.h1,
        legacyTitle: LOCATION_HE[city.id]?.seoTitle,
      },
      viewports: {},
    };
  }

  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.addInitScript(() => {
    sessionStorage.setItem("adwrks_popup_session_suppressed", "1");
  });

  for (const city of WAVE1) {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const url = `${BASE}${encodeURI(city.path)}`;
      const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
      const checks = await pageChecks(page);
      const entry = report.wave1[city.id];
      entry.viewports[vp.name] = { status: res?.status(), ...checks };
      if (res?.status() !== 200) report.failures.push(`${city.id} ${vp.name} status ${res?.status()}`);
      if (!checks.pilotClass) report.failures.push(`${city.id} missing pilot class`);
      if (checks.h1Count !== 1) report.failures.push(`${city.id} h1 count ${checks.h1Count}`);
      if (checks.heroSiteCheck) report.failures.push(`${city.id} hero has site-check`);
      if (checks.hasHorizontalScroll) report.failures.push(`${city.id} ${vp.name} horizontal scroll`);
      if (vp.name === "desktop-1440") {
        await page.screenshot({ path: join(OUT, `${city.id}-desktop-1440-full.png`), fullPage: true });
        await page.locator(".loc-pilot-hero").screenshot({ path: join(OUT, `${city.id}-desktop-1440-hero.png`) });
      }
      if (vp.name === "mobile-390") {
        await page.screenshot({ path: join(OUT, `${city.id}-mobile-390-full.png`), fullPage: true });
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE}${encodeURI(city.path)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const cta = page.locator(".loc-pilot-hero-cta-primary").first();
    if ((await cta.count()) > 0) {
      await cta.click();
      const dialog = page.locator(".contextual-popup-dialog--tel-aviv-pilot");
      await dialog.waitFor({ state: "visible", timeout: 20000 });
      const headline = await page.locator(".contextual-popup-title").first().textContent();
      report.wave1[city.id].popupHeadline = headline?.trim();
      if (!headline?.includes(POPUP_HEADLINE.slice(0, 20))) {
        report.failures.push(`${city.id} popup headline mismatch`);
      }
      await page.screenshot({ path: join(OUT, `${city.id}-popup-desktop.png`) });
      await page.locator(".contextual-popup-close").click();
    }
  }

  const rPage = await browser.newPage();
  for (const leg of REGRESSION_LEGACY) {
    await rPage.goto(`${BASE}${encodeURI(leg.path)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const pilot = (await rPage.locator(".sp-page--tel-aviv-pilot").count()) > 0;
    report.regression[leg.id] = { path: leg.path, pilotClass: pilot };
    if (pilot) report.failures.push(`regression ${leg.id} should be legacy`);
  }
  await rPage.close();

  const prodPage = await browser.newPage();
  await prodPage.goto(PROD_TA, { waitUntil: "domcontentloaded", timeout: 120000 });
  report.telAvivProd = await prodPage.evaluate(() => ({
    title: document.title,
    h1: document.querySelector("h1")?.textContent?.trim() ?? "",
    pilotClass: document.querySelector(".sp-page--tel-aviv-pilot") !== null,
  }));
  await prodPage.goto(`${BASE}${encodeURI("/סוכנות-שיווק-דיגיטלי-בתל-אביב/")}`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  report.telAvivPreview = await prodPage.evaluate(() => ({
    title: document.title,
    h1: document.querySelector("h1")?.textContent?.trim() ?? "",
    pilotClass: document.querySelector(".sp-page--tel-aviv-pilot") !== null,
  }));

  await browser.close();
  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log("Wrote", join(OUT, "report.json"));
  console.log("Failures:", report.failures.length, report.failures);
  process.exit(report.failures.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});