/**
 * Rendered copy QA — pilot source strings + HTML scan for all location URLs.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCATION_ROUTES, JERUSALEM_AREA_HE_PATH, JERUSALEM_AREA_EN_PATH } from "../src/lib/pages/locations/paths.ts";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";

const BANNED = [
  /בלי לשכפל/i,
  /תמיכה עתידית/i,
  /שטרם הוקמו/i,
  /שטרם פורסמו/i,
  /כפילות תוכן/i,
  /תכנון פנימי/i,
  /without duplicat/i,
  /without creating pages/i,
  /unpublished URL/i,
  /future service zone/i,
  /internal planning/i,
  /towns not on the site/i,
  /keyword cannibal/i,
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

async function scanHtml(base, path, locale, id) {
  const url = `${base}${encodeURI(path)}`;
  const res = await fetch(url, { redirect: "follow" });
  const html = await res.text();
  const hits = [];
  for (const re of BANNED) {
    if (re.test(html)) hits.push({ pattern: re.source });
  }
  return { url, status: res.status, hits, id, locale };
}

const base = process.env.QA_BASE_URL ?? "https://adwrks.co.il";
const rendered = [];
for (const r of LOCATION_ROUTES) {
  for (const locale of ["he", "en"]) {
    const path = locale === "he" ? r.he : r.en;
    rendered.push(await scanHtml(base, path, locale, r.id));
  }
}

const liveBanned = rendered.filter((r) => r.hits.length > 0);
const httpFailures = rendered.filter((r) => r.status !== 200);

const jerusalemHe = rendered.find((r) => r.path === JERUSALEM_AREA_HE_PATH || r.url.includes(encodeURI(JERUSALEM_AREA_HE_PATH)));
const jerusalemChecks = {
  heHasApprovedHero: rendered.find(
    (r) => r.id === "jerusalem-area" && r.locale === "he" && r.url.includes(encodeURI(JERUSALEM_AREA_HE_PATH))
  ),
};

mkdirSync(OUT, { recursive: true });
writeFileSync(
  join(OUT, "pilot-strings.json"),
  JSON.stringify({ failures, checked: LOCATION_ROUTES.length }, null, 2)
);
writeFileSync(
  join(OUT, "rendered-all-locations.json"),
  JSON.stringify({ base, rendered, liveBanned, httpFailures }, null, 2)
);

const failLive = process.env.QA_FAIL_ON_LIVE === "1";
const failRendered = process.env.QA_RENDERED_HTML === "1" || failLive;

console.log(
  JSON.stringify(
    {
      sourceFailures: failures.length,
      renderedUrls: rendered.length,
      renderedBanned: liveBanned.length,
      httpNot200: httpFailures.length,
      failLive,
    },
    null,
    2
  )
);

const exitCode =
  failures.length ||
  (failRendered && (liveBanned.length || httpFailures.length)) ||
  (failLive && liveBanned.length)
    ? 1
    : 0;
process.exit(exitCode);