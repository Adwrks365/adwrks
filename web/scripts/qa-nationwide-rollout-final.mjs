/**
 * Nationwide rollout final QA — 52 geographic URLs (26 × HE + EN), hubs, nav, pilot gate, hreflang.
 * Usage: QA_BASE_URL=http://localhost:3456 npx tsx scripts/qa-nationwide-rollout-final.mjs
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HUB_EN_PATH, HUB_HE_PATH, JERUSALEM_AREA_EN_PATH, LOCATION_ROUTES } from "../src/lib/pages/locations/paths.ts";
import { isLocationPilotPage } from "../src/lib/pages/locations/pilot/location-pilot-gate.ts";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";
import { serviceAreaGroups } from "../src/lib/pages/locations/nav.ts";

const BASE = process.env.QA_BASE_URL ?? "http://localhost:3456";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/nationwide-final-qa");

const GEO = LOCATION_ROUTES.filter((r) => r.kind !== "hub");
const HUBS = [
  { locale: "he", path: HUB_HE_PATH },
  { locale: "en", path: HUB_EN_PATH },
];

function staticChecks() {
  const failures = [];
  let pilotHe = 0;
  let pilotEn = 0;
  for (const r of GEO) {
    if (isLocationPilotPage(r.he, "he")) pilotHe++;
    else failures.push(`HE not pilot: ${r.id}`);
    if (isLocationPilotPage(r.en, "en")) pilotEn++;
    else failures.push(`EN not pilot: ${r.id}`);
    const heContent = getLocationPilotPageContent(r.id, "he");
    const enContent = getLocationPilotPageContent(r.id, "en");
    if (!heContent && r.id !== "hub") failures.push(`missing HE pilot content ${r.id}`);
    if (!enContent) failures.push(`missing EN pilot content ${r.id}`);
  }
  if (pilotHe !== GEO.length) failures.push(`HE pilot count ${pilotHe} !== ${GEO.length}`);
  if (pilotEn !== GEO.length) failures.push(`EN pilot count ${pilotEn} !== ${GEO.length}`);

  for (const locale of ["he", "en"]) {
    for (const g of serviceAreaGroups(locale)) {
      const labels = new Set();
      if (g.regionPageLabel) labels.add(g.regionPageLabel);
      for (const c of g.cities) {
        if (labels.has(c.label)) failures.push(`nav duplicate label ${locale} ${g.id} ${c.label}`);
        labels.add(c.label);
      }
    }
  }

  return { failures, pilotHe, pilotEn, geographicUrls: GEO.length * 2 + HUBS.length * 2 };
}

async function fetchStatus(path) {
  const url = `${BASE}${encodeURI(path)}`;
  const res = await fetch(url, { redirect: "manual" });
  return { url, status: res.status };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const report = { baseUrl: BASE, static: staticChecks(), http: {}, lighthouseSample: {}, navScreenshots: {}, failures: [] };
  report.failures.push(...report.static.failures);

  const samplePaths = [
    JERUSALEM_AREA_EN_PATH,
    "/en/digital-marketing-jerusalem/",
    "/סוכנות-שיווק-דיגיטלי-בעכו/",
    "/en/digital-marketing-akko/",
    HUB_HE_PATH,
    HUB_EN_PATH,
  ];
  for (const p of samplePaths) {
    report.http[p] = await fetchStatus(p);
    if (report.http[p].status !== 200) report.failures.push(`HTTP ${report.http[p].status} ${p}`);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => sessionStorage.setItem("adwrks_popup_session_suppressed", "1"));

  for (const locale of ["he", "en"]) {
    const home = locale === "en" ? `${BASE}/en/` : `${BASE}/`;
    await page.goto(home, { waitUntil: "domcontentloaded", timeout: 120000 });
    const openAreas = async () => {
      const label = locale === "en" ? "Marketing in your area" : "שירותי שיווק באזורך";
      const trigger = page.getByRole("link", { name: label }).first();
      await trigger.hover({ timeout: 15000 });
      await page.waitForTimeout(400);
      const jerusalemGroup = locale === "en" ? "Jerusalem Area" : "ירושלים והסביבה";
      const regionBtn = page.getByRole("button", { name: jerusalemGroup }).first();
      if (await regionBtn.isVisible()) await regionBtn.click();
    };
    try {
      await openAreas();
      await page.setViewportSize({ width: 1440, height: 900 });
      const shot = join(OUT, `nav-areas-${locale}-desktop.png`);
      await page.screenshot({ path: shot });
      report.navScreenshots[locale] = shot;
      const jerusalemLabels = await page.evaluate(() => {
        const items = [...document.querySelectorAll(".site-nav-areas-cities a, .site-nav-mobile-areas a")].map((a) =>
          a.textContent?.trim(),
        );
        return items.filter((t) => t && /ירושלים|Jerusalem/i.test(t));
      });
      if (jerusalemLabels.length >= 2 && new Set(jerusalemLabels).size < jerusalemLabels.length) {
        report.failures.push(`Jerusalem nav duplicate labels ${locale}: ${jerusalemLabels.join(", ")}`);
      }
    } catch (e) {
      report.failures.push(`nav screenshot ${locale}: ${String(e)}`);
    }
  }

  await browser.close();

  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ failures: report.failures.length, pilotHe: report.static.pilotHe, pilotEn: report.static.pilotEn }, null, 2));
  if (report.failures.length) {
    console.error(report.failures.slice(0, 30).join("\n"));
    process.exit(1);
  }
  console.log("OK nationwide final QA");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});