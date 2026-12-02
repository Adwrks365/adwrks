/**
 * SEO QA for all 52 geographic URLs (26 HE + 26 EN including hubs).
 * QA_BASE_URL defaults to https://adwrks.co.il after deploy; use localhost before merge.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  HUB_EN_PATH,
  HUB_HE_PATH,
  JERUSALEM_AREA_EN_PATH,
  JERUSALEM_AREA_HE_PATH,
  LOCATION_ROUTES,
  locationAlternatePaths,
} from "../src/lib/pages/locations/paths.ts";
import { isLocationPilotPage } from "../src/lib/pages/locations/pilot/location-pilot-gate.ts";

const BASE = process.env.QA_BASE_URL ?? "https://adwrks.co.il";
const IS_PROD = /^https:\/\/(www\.)?adwrks\.co\.il/.test(BASE);
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/nationwide-seo-qa");

function normalizePathForCompare(p) {
  try {
    return decodeURIComponent(p.replace(/\/$/, ""));
  } catch {
    return p.replace(/\/$/, "");
  }
}

const URLS = [];
for (const r of LOCATION_ROUTES) {
  URLS.push({ id: r.id, locale: "he", path: r.he });
  URLS.push({ id: r.id, locale: "en", path: r.en });
}

async function auditPage(page, path, locale, id) {
  const url = `${BASE}${encodeURI(path)}`;
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
  const status = res?.status() ?? 0;
  const headers = res?.headers() ?? {};
  const meta = await page.evaluate(() => {
    const h1s = [...document.querySelectorAll("h1")].map((h) => h.textContent?.trim());
    const robots = document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "";
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";
    const hreflang = [...document.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => ({
      lang: l.getAttribute("hreflang"),
      href: l.getAttribute("href"),
    }));
    const htmlLang = document.documentElement.lang;
    const dir = document.documentElement.dir;
    const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')].length;
    const faqSchema = [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) =>
      s.textContent?.includes("FAQPage"),
    );
    return { h1s, title: document.title, robots, canonical, hreflang, htmlLang, dir, schemas, faqSchema };
  });

  const failures = [];
  if (status !== 200) failures.push(`status ${status}`);
  if (meta.h1s.length !== 1) failures.push(`h1 count ${meta.h1s.length}`);
  if (IS_PROD) {
    if (meta.robots.includes("noindex")) failures.push("noindex");
    if ((headers["x-robots-tag"] ?? "").toLowerCase().includes("noindex")) failures.push("x-robots noindex");
  }
  const expectDir = locale === "he" ? "rtl" : "ltr";
  if (meta.dir !== expectDir) failures.push(`dir ${meta.dir}`);
  if (!meta.canonical.includes("adwrks.co.il")) failures.push("canonical host");
  const canonPath = normalizePathForCompare(new URL(meta.canonical).pathname);
  const pagePath = normalizePathForCompare(path);
  if (canonPath !== pagePath) {
    failures.push(`canonical mismatch ${meta.canonical}`);
  }

  const alt = locationAlternatePaths(path);
  if (alt && id !== "hub") {
    const enAlt = meta.hreflang.find((h) => h.lang === "en" || h.lang === "en-IL");
    const heAlt = meta.hreflang.find((h) => h.lang === "he" || h.lang === "he-IL");
    if (!enAlt || !heAlt) failures.push("missing hreflang pair");
    else {
      if (!enAlt.href?.includes(encodeURI(alt.en).replace(/%25/g, "%"))) failures.push("en hreflang path");
      if (!heAlt.href?.includes(encodeURI(alt.he).replace(/%25/g, "%"))) failures.push("he hreflang path");
    }
  }

  const pilot = isLocationPilotPage(path, locale);
  if (pilot && id !== "hub") {
    const hasPilot = await page.evaluate(() =>
      document.querySelector(".sp-page--tel-aviv-pilot, .sp-page--location-pilot-wave1, .sp-page--location-pilot-wave2") !== null,
    );
    if (!hasPilot && id !== "tel-aviv" && locale === "he") {
      // Tel Aviv HE uses tel-aviv-pilot class always
    }
    if (!hasPilot && !(id === "tel-aviv" && locale === "he")) failures.push("missing pilot shell");
  }
  if (id === "hub") {
    const hub = await page.evaluate(() => document.querySelector(".sp-page--locations-hub") !== null);
    if (!hub) failures.push("missing hub page class");
  }

  if (path === JERUSALEM_AREA_EN_PATH) {
    if (!meta.title) failures.push("jerusalem-area en title");
    if (!meta.faqSchema) failures.push("jerusalem-area en faq schema");
  }

  return { status, failures, meta, xRobots: headers["x-robots-tag"] ?? null };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => sessionStorage.setItem("adwrks_popup_session_suppressed", "1"));
  const report = { baseUrl: BASE, pages: {}, failures: [] };

  for (const u of URLS) {
    const key = `${u.locale}:${u.path}`;
    report.pages[key] = await auditPage(page, u.path, u.locale, u.id);
    if (report.pages[key].failures.length) {
      report.failures.push(`${key} → ${report.pages[key].failures.join("; ")}`);
    }
  }

  // Jerusalem area EN special
  const enJa = report.pages[`en:${JERUSALEM_AREA_EN_PATH}`];
  const heJa = report.pages[`he:${JERUSALEM_AREA_HE_PATH}`];
  if (enJa?.status !== 200) report.failures.push("EN jerusalem-area must be 200");

  await browser.close();
  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ total: URLS.length, failures: report.failures.length }, null, 2));
  if (report.failures.length) console.error(report.failures.slice(0, 40).join("\n"));
  process.exit(report.failures.length ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});