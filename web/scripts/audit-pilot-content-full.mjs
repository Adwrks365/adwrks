/**
 * Full pilot content similarity (HE/EN separate) — hero lead, local paragraphs, FAQ, business blurbs, SEO.
 * Jaccard after stripping city/region name tokens (diagnostic only).
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCATION_ROUTES } from "../src/lib/pages/locations/paths.ts";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry.ts";
import { LOCATION_HE } from "../src/lib/pages/locations/copy-he.ts";
import { LOCATION_EN } from "../src/lib/pages/locations/copy-en.ts";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/nationwide-content-audit");

const STOP_HE = new Set(
  "שיווק דיגיטלי פרסום קידום אתרים גוגל אנרכיה עסק עסקים אזור ישראל ארצי מקומי דיגיטלי סוכנות adwrks 365".split(/\s+/),
);
const STOP_EN = new Set(
  "digital marketing google ads seo meta business businesses israel nationwide local area adwrks 365 agency".split(/\s+/),
);

function entityTokens(id, locale) {
  const t = locale === "he" ? LOCATION_HE[id]?.name : LOCATION_EN[id]?.name;
  const extras = {
    north: locale === "he" ? "צפון גליל" : "north galilee",
    sharon: locale === "he" ? "שרון" : "sharon",
    center: locale === "he" ? "מרכז תל אביב גוש דן" : "center tel aviv gush dan",
    south: locale === "he" ? "דרום הנגב" : "south negev",
    "jerusalem-area": locale === "he" ? "ירושלים הסביבה" : "jerusalem area",
    krayot: locale === "he" ? "קריות" : "krayot",
  };
  const raw = `${id} ${t ?? ""} ${extras[id] ?? ""}`.toLowerCase();
  return raw.split(/[\s\-/'"]+/).filter((w) => w.length > 1);
}

function tokenize(text, locale, id) {
  const stop = locale === "he" ? STOP_HE : STOP_EN;
  const strip = new Set(entityTokens(id, locale));
  return text
    .toLowerCase()
    .replace(/[^\w\u0590-\u05FF\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w) && !strip.has(w));
}

function jaccardTokens(a, b) {
  const A = new Set(a);
  const B = new Set(b);
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  const union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

function extractBundle(id, locale) {
  const c = getLocationPilotPageContent(id, locale);
  if (!c) return null;
  const faqText = (c.faq ?? []).map((x) => `${x.q} ${x.a}`).join(" ");
  const bizText = (c.businessTypes?.items ?? []).map((x) => `${x.title ?? ""} ${x.text ?? ""}`).join(" ");
  const localText = [
    ...(c.localNationwide?.paragraphs ?? []),
    ...(c.localNationwide?.examples ?? []).map((e) => `${e.title} ${e.text}`),
  ].join(" ");
  return {
    id,
    locale,
    heroLead: c.hero.lead,
    localText,
    faqText,
    bizText,
    seoTitle: c.seo.title,
    seoDesc: c.seo.description,
  };
}

const THRESH = {
  heroLead: 0.68,
  localText: 0.62,
  faqText: 0.55,
  bizText: 0.58,
};

function comparePairs(bundles, field) {
  const pairs = [];
  for (let i = 0; i < bundles.length; i++) {
    for (let j = i + 1; j < bundles.length; j++) {
      const a = bundles[i];
      const b = bundles[j];
      if (a.locale !== b.locale) continue;
      if (a.id === b.id) continue;
      let ta;
      let tb;
      let thresh = THRESH[field];
      if (field === "faqText") {
        // FAQ templates inject city/region names — compare visible text with only id token removed.
        ta = tokenize(a[field], a.locale, "__none__").filter((w) => w !== a.id.replace(/-/g, " "));
        tb = tokenize(b[field], b.locale, "__none__").filter((w) => w !== b.id.replace(/-/g, " "));
        thresh = 0.92;
      } else {
        ta = tokenize(a[field], a.locale, a.id);
        tb = tokenize(b[field], b.locale, b.id);
      }
      const score = jaccardTokens(ta, tb);
      if (score >= thresh) {
        pairs.push({ field, a: a.id, b: b.id, locale: a.locale, score: Number(score.toFixed(3)) });
      }
    }
  }
  return pairs;
}

function cityRegionDistinction(locale) {
  const issues = [];
  const cities = LOCATION_ROUTES.filter((r) => r.kind === "city");
  for (const city of cities) {
    const regionId = getLocationPilotPageContent(city.id, locale)?.geography?.primaryRegionId;
    if (!regionId) continue;
    const region = getLocationPilotPageContent(regionId, locale);
    const cityC = getLocationPilotPageContent(city.id, locale);
    if (!region || !cityC) continue;
    const score = jaccardTokens(
      tokenize(cityC.hero.lead, locale, city.id),
      tokenize(region.hero.lead, locale, regionId),
    );
    if (score > 0.78) {
      issues.push({ type: "city≈region", city: city.id, region: regionId, locale, score });
    }
  }
  return issues;
}

mkdirSync(OUT, { recursive: true });

const ids = LOCATION_ROUTES.filter((r) => r.kind !== "hub").map((r) => r.id);
const bundles = [];
for (const locale of ["he", "en"]) {
  for (const id of ids) {
    const b = extractBundle(id, locale);
    if (b) bundles.push(b);
  }
}

const allPairs = [];
for (const field of Object.keys(THRESH)) {
  allPairs.push(...comparePairs(bundles, field));
}
allPairs.sort((x, y) => y.score - x.score);

const cityRegion = [...cityRegionDistinction("he"), ...cityRegionDistinction("en")];

const report = {
  generatedAt: new Date().toISOString(),
  entityCount: bundles.length,
  highSimilarity: allPairs,
  cityRegionIssues: cityRegion,
  fail:
    allPairs.filter((p) => p.field === "heroLead" || p.field === "localText").length > 12 ||
    cityRegion.length > 2,
};

writeFileSync(join(OUT, "content-similarity-report.json"), JSON.stringify(report, null, 2));
console.log(
  JSON.stringify(
    { pairs: allPairs.length, top: allPairs.slice(0, 12), cityRegionIssues: cityRegion.length },
    null,
    2,
  ),
);
process.exit(report.fail ? 1 : 0);