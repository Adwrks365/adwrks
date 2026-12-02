/**
 * Fail if customer-facing location copy contains internal SEO/rollout language.
 * Scans pilot page strings (hero, services, FAQ, region intros) + hub copy.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCATION_ROUTES } from "../src/lib/pages/locations/paths.ts";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";
import { HUB_HE } from "../src/lib/pages/locations/copy-he.ts";
import { HUB_EN } from "../src/lib/pages/locations/copy-en.ts";

const HE_PATTERNS = [
  /בלי לשכפל/i,
  /כפילות תוכן/i,
  /שכפול תוכן/i,
  /עמוד העיר/i,
  /עמוד אזור/i,
  /עמודי ערים/i,
  /עמוד ייעודי/i,
  /שטרם הוקמו/i,
  /שטרם פורסמו/i,
  /ללא עמוד/i,
  /תמיכה עתידית/i,
  /תכנון פנימי/i,
  /בלי קישורים לעמודים/i,
  /תבנית המאושרת/i,
  /מניעת כפילות/i,
  /גל\s*[0-9]/i,
  /פיילוט/i,
];
const EN_PATTERNS = [
  /without duplicat/i,
  /duplicate content/i,
  /keyword cannibal/i,
  /unpublished URL/i,
  /dedicated page yet/i,
  /future service zone/i,
  /internal planning/i,
  /rollout/i,
  /wave\s*[0-9]/i,
  /pilot template/i,
  /region page vs/i,
  /city page for city-focused/i,
  /this page is for businesses across/i,
];

function collectStrings(obj, out = []) {
  if (obj == null) return out;
  if (typeof obj === "string") {
    out.push(obj);
    return out;
  }
  if (Array.isArray(obj)) {
    for (const v of obj) collectStrings(v, out);
    return out;
  }
  if (typeof obj === "object") {
    for (const v of Object.values(obj)) collectStrings(v, out);
  }
  return out;
}

function scan(id, locale, strings) {
  const patterns = locale === "he" ? HE_PATTERNS : EN_PATTERNS;
  const hits = [];
  for (const s of strings) {
    for (const re of patterns) {
      if (re.test(s)) hits.push({ id, locale, match: re.source, excerpt: s.slice(0, 120) });
    }
  }
  return hits;
}

const allHits = [];
const ids = LOCATION_ROUTES.filter((r) => r.kind !== "hub").map((r) => r.id);
for (const locale of ["he", "en"]) {
  for (const id of ids) {
    const c = getLocationPilotPageContent(id, locale);
    if (!c) continue;
    allHits.push(...scan(id, locale, collectStrings(c)));
  }
}

for (const [locale, hub] of [
  ["he", HUB_HE],
  ["en", HUB_EN],
]) {
  allHits.push(...scan("hub", locale, collectStrings(hub)));
}

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/internal-copy-audit");
mkdirSync(OUT, { recursive: true });
const report = { hits: allHits, count: allHits.length };
writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ hits: allHits.length, sample: allHits.slice(0, 15) }, null, 2));
process.exit(allHits.length ? 1 : 0);