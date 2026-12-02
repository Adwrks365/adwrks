/**
 * Rendered copy QA — pilot strings + optional live HTML scrape.
 * Fails on internal rollout/SEO phrases in customer-visible text.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCATION_ROUTES, JERUSALEM_AREA_HE_PATH } from "../src/lib/pages/locations/paths.ts";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";

const BANNED = [
  /בלי לשכפל/i,
  /תמיכה עתידית/i,
  /שטרם הוקמו/i,
  /כפילות תוכן/i,
  /תכנון פנימי/i,
  /without duplicat/i,
  /unpublished URL/i,
  /future service zone/i,
  /internal planning/i,
];

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/content-quality-qa");

function flatten(o, out = []) {
  if (typeof o === "string") out.push(o);
  else if (Array.isArray(o)) o.forEach((v) => flatten(v, out));
  else if (o && typeof o === "object") Object.values(o).forEach((v) => flatten(v, out));
  return out;
}

const failures = [];
for (const r of LOCATION_ROUTES.filter((x) => x.kind !== "hub")) {
  for (const locale of ["he", "en"]) {
    const c = getLocationPilotPageContent(r.id, locale);
    if (!c) continue;
    for (const s of flatten(c)) {
      for (const re of BANNED) {
        if (re.test(s)) failures.push({ id: r.id, locale, pattern: re.source, excerpt: s.slice(0, 100) });
      }
    }
  }
}

const HERO = getLocationPilotPageContent("jerusalem-area", "he");
const required =
  "ADWRKS 365 מעניקה שירותי שיווק דיגיטלי לעסקים בירושלים והסביבה, באמצעות פרסום ממומן";
if (!HERO?.hero.lead.includes(required)) {
  failures.push({ id: "jerusalem-area", locale: "he", pattern: "required-hero", excerpt: HERO?.hero.lead?.slice(0, 80) });
}

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "pilot-strings.json"), JSON.stringify({ failures, checked: LOCATION_ROUTES.length }, null, 2));

async function liveSample() {
  const base = process.env.QA_BASE_URL ?? "https://adwrks.co.il";
  const url = `${base}${encodeURI(JERUSALEM_AREA_HE_PATH)}`;
  const res = await fetch(url);
  const html = await res.text();
  const liveBanned = failures.filter((f) => false);
  for (const re of BANNED) {
    if (re.test(html)) liveBanned.push({ url, pattern: re.source });
  }
  return { status: res.status, liveBanned };
}

const live = await liveSample();
writeFileSync(join(OUT, "live-jerusalem.json"), JSON.stringify(live, null, 2));
const failLive = process.env.QA_FAIL_ON_LIVE === "1";
console.log(
  JSON.stringify(
    {
      sourceFailures: failures.length,
      liveProdHints: live.liveBanned.length,
      liveHttp: live.status,
      note:
        live.liveBanned.length && !failLive
          ? "Prod still on old copy until merge; source=0 is gate for this branch"
          : undefined,
    },
    null,
    2
  )
);
process.exit(failures.length || (failLive && live.liveBanned.length) ? 1 : 0);