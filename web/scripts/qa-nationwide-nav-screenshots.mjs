/**
 * Service-area nav — all regions expanded, HE+EN, desktop+mobile screenshots.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { serviceAreaGroups } from "../src/lib/pages/locations/nav.ts";

const BASE = process.env.QA_BASE_URL ?? "https://adwrks.co.il";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/nationwide-nav-screenshots");

const GROUP_LABELS_HE = ["צפון", "שרון", "מרכז", "דרום", "ירושלים והסביבה"];
const GROUP_LABELS_EN = ["North", "Sharon", "Central Israel", "South", "Jerusalem Area"];

async function openAreasMenu(page, locale, isMobile) {
  const navLabel = locale === "en" ? "Marketing in your area" : "שירותי שיווק באזורך";
  if (isMobile) {
    await page.getByRole("button", { name: locale === "en" ? "Open menu" : "פתח תפריט" }).click();
    await page.getByRole("button", { name: navLabel }).click();
  } else {
    await page.getByRole("link", { name: navLabel }).first().hover();
  }
  await page.waitForTimeout(300);
}

async function captureNav(page, locale, viewport, suffix) {
  const home = locale === "en" ? `${BASE}/en/` : `${BASE}/`;
  const isMobile = viewport.width < 500;
  await page.setViewportSize(viewport);
  await page.goto(home, { waitUntil: "domcontentloaded", timeout: 120000 });
  const cookie = page.getByRole("button", { name: /אשר|Accept|הבנתי|Got it/i }).first();
  if (await cookie.isVisible().catch(() => false)) await cookie.click();
  await openAreasMenu(page, locale, isMobile);

  const groups = locale === "en" ? GROUP_LABELS_EN : GROUP_LABELS_HE;
  for (const g of groups) {
    const btn = page.getByRole("button", { name: g }).first();
    if (await btn.isVisible()) await btn.click();
    await page.waitForTimeout(150);
  }

  const file = join(OUT, `nav-${locale}-${suffix}-all-regions-open.png`);
  await page.screenshot({ path: file, fullPage: false });
  return file;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => {
    sessionStorage.setItem("adwrks_popup_session_suppressed", "1");
    try {
      localStorage.setItem("adwrks_cookie_consent", "1");
    } catch {
      /* ignore */
    }
  });

  for (const locale of ["he", "en"]) {
    const groups = serviceAreaGroups(locale);
    for (const g of groups) {
      const labels = new Set();
      if (g.regionPageLabel) labels.add(g.regionPageLabel);
      for (const c of g.cities) {
        if (labels.has(c.label)) throw new Error(`duplicate label ${locale} ${g.id} ${c.label}`);
        labels.add(c.label);
      }
    }
    await captureNav(page, locale, { width: 1440, height: 900 }, "desktop");
    await captureNav(page, locale, { width: 390, height: 844 }, "mobile");
  }

  await browser.close();
  console.log("OK nav screenshots", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});