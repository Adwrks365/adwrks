/**
 * Wave 2 region pilot QA — local/preview, no form submits.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getLocationPilotPageContent, getLocationPilotSeo } from "../src/lib/pages/locations/pilot/location-pilot-registry";
import { JERUSALEM_AREA_HE_PATH } from "../src/lib/pages/locations/paths";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3456";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/wave2-pilot-qa");

const WAVE2 = [
  { id: "north", path: "/סוכנות-שיווק-דיגיטלי-בצפון/" },
  { id: "krayot", path: "/סוכנות-שיווק-דיגיטלי-בקריות/" },
  { id: "sharon", path: "/סוכנות-שיווק-דיגיטלי-בשרון/" },
  { id: "center", path: "/סוכנות-שיווק-דיגיטלי-במרכז/" },
  { id: "south", path: "/סוכנות-שיווק-דיגיטלי-בדרום/" },
  { id: "jerusalem-area", path: JERUSALEM_AREA_HE_PATH },
];

const WAVE1_SPOT = ["/סוכנות-שיווק-דיגיטלי-בתל-אביב/", "/סוכנות-שיווק-דיגיטלי-בחיפה/", "/סוכנות-שיווק-דיגיטלי-בירושלים/"];

async function main() {
  mkdirSync(OUT, { recursive: true });
  const report = { baseUrl: BASE, wave2: {}, regressions: {}, nav: {}, failures: [] };
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => sessionStorage.setItem("adwrks_popup_session_suppressed", "1"));

  for (const region of WAVE2) {
    const content = getLocationPilotPageContent(region.id);
    const seo = getLocationPilotSeo(region.id);
    await page.goto(`${BASE}${encodeURI(region.path)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const checks = await page.evaluate(() => ({
      h1: document.querySelector("h1")?.textContent?.trim() ?? "",
      title: document.title,
      pilot: document.querySelector(".sp-page--location-pilot-wave2") !== null,
      regionCities: document.querySelector(".loc-pilot-section-region-cities") !== null,
      hScroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
    }));
    report.wave2[region.id] = { ...checks, expectedH1: content?.hero.h1, expectedTitle: seo?.title };
    if (checks.h1 !== content?.hero.h1) report.failures.push(`${region.id} h1`);
    if (!checks.pilot) report.failures.push(`${region.id} missing wave2 class`);
    if (!checks.regionCities) report.failures.push(`${region.id} missing region cities section`);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: join(OUT, `${region.id}-desktop.png`), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: join(OUT, `${region.id}-mobile.png`), fullPage: true });
  }

  for (const p of WAVE1_SPOT) {
    await page.goto(`${BASE}${encodeURI(p)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const wave2 = await page.evaluate(() => document.querySelector(".sp-page--location-pilot-wave2") !== null);
    report.regressions[p] = { wave2Class: wave2 };
    if (wave2) report.failures.push(`wave1 polluted ${p}`);
  }

  const openDesktopAreas = async () => {
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const areasBtn = page.locator(".site-nav-link-dropdown").filter({ hasText: "שירותי שיווק באזורך" });
    if ((await areasBtn.count()) > 0) {
      await areasBtn.first().hover();
      await page.waitForTimeout(300);
    }
  };

  await page.setViewportSize({ width: 1440, height: 900 });
  await openDesktopAreas();
  report.nav.desktopHasJerusalemArea = (await page.getByRole("link", { name: /ירושלים והסביבה/ }).count()) > 0;
  report.nav.desktopHasKrayot = (await page.getByRole("link", { name: /אזור הקריות/ }).count()) > 0;
  report.nav.desktopPrimaryGroups = await page
    .locator(".site-nav-areas-group > .site-nav-areas-group-label, .site-nav-areas-panel .site-nav-area-region")
    .count();
  await page.screenshot({ path: join(OUT, "nav-desktop-areas-open.png") });

  async function mobileNavShot(width, height, name) {
    await page.setViewportSize({ width, height });
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 120000 });
    const toggle = page.locator("button[aria-controls='mobile-nav']");
    await toggle.click();
    await page.waitForTimeout(400);
    const areas = page.locator("#mobile-nav").getByText("שירותי שיווק באזורך").first();
    await areas.click();
    await page.waitForTimeout(400);
    report.nav[`${name}KrayotUnderNorth`] =
      (await page.locator("#mobile-nav").getByRole("link", { name: /אזור הקריות/ }).count()) > 0;
    await page.screenshot({ path: join(OUT, `nav-mobile-areas-open-${name}.png`) });
    await toggle.click();
  }

  for (const [name, w, h] of [
    ["390", 390, 844],
    ["360", 360, 740],
    ["768", 768, 1024],
  ]) {
    await mobileNavShot(w, h, name);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE}${encodeURI("/סוכנות-שיווק-דיגיטלי-בצפון/")}`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await page.locator(".loc-pilot-section-region-cities").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT, "north-region-cities-section.png") });
  const northLinks = await page.locator(".loc-pilot-section-region-cities a").allTextContents();
  if (!northLinks.some((t) => t.includes("אזור הקריות"))) report.failures.push("north missing krayot region card");

  await page.goto(`${BASE}${encodeURI(JERUSALEM_AREA_HE_PATH)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.locator(".loc-pilot-section-region-cities").scrollIntoViewIfNeeded();
  await page.screenshot({ path: join(OUT, "jerusalem-area-city-card.png") });
  const jerusalemLabel = await page
    .locator(".loc-pilot-section-region-cities a[href*='בירושלים']")
    .first()
    .textContent();
  if (!jerusalemLabel?.trim().startsWith("ירושלים") || jerusalemLabel.includes("והסביבה")) {
    report.failures.push(`jerusalem-area card label: ${jerusalemLabel}`);
  }

  const enJerusalemArea = await page.request.get(`${BASE}/en/digital-marketing-jerusalem-area/`);
  report.enJerusalemAreaStatus = enJerusalemArea.status();
  if (enJerusalemArea.status() !== 404) report.failures.push(`en jerusalem-area expected 404 got ${enJerusalemArea.status()}`);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE}/en/`, { waitUntil: "domcontentloaded", timeout: 120000 });
  const enJerusalemAreaNav = await page.getByRole("link", { name: /Jerusalem and area/i }).count();
  report.nav.enJerusalemAreaLinkCount = enJerusalemAreaNav;
  if (enJerusalemAreaNav > 0) report.failures.push("en nav exposes jerusalem-area");

  const heMeta = await page.request.get(`${BASE}${encodeURI(JERUSALEM_AREA_HE_PATH)}`);
  const heHtml = await heMeta.text();
  report.heJerusalemHreflangEn = /<link[^>]+hreflang="en"[^>]+digital-marketing-jerusalem-area/i.test(heHtml);
  if (report.heJerusalemHreflangEn) report.failures.push("he jerusalem-area has en hreflang");

  const sitemapEn = await page.request.get(`${BASE}/sitemap-en.xml`);
  report.sitemapEnHasJerusalemArea = (await sitemapEn.text()).includes("digital-marketing-jerusalem-area");
  if (report.sitemapEnHasJerusalemArea) report.failures.push("sitemap-en lists jerusalem-area");

  await browser.close();
  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log("Failures:", report.failures.length, report.failures);
  process.exit(report.failures.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});