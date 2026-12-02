/** Source-based uniqueness — reflects deployed HTML when build matches PR. */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry";
import { getTelAvivPilotPageContent } from "../src/lib/pages/locations/pilot/tel-aviv-pilot-content";
import { WAVE1_PILOT_FAQ } from "../src/lib/pages/locations/pilot/location-pilot-wave1-faq-he";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/wave1-final-audit");
mkdirSync(OUT, { recursive: true });

const IDS = ["tel-aviv", "karmiel", "haifa", "netanya", "herzliya", "jerusalem", "ramat-gan"];
const WAVE1 = IDS.filter((id) => id !== "tel-aviv");

const GEO = [
  "תל אביב",
  "כרמיאל",
  "חיפה",
  "נתניה",
  "הרצליה",
  "ירושלים",
  "רמת גן",
  "גליל",
  "גוש דן",
  "שרון",
  "קריות",
  "מטרופולין",
  "הארץ",
  "בכל הארץ",
];

function tok(t) {
  return t.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1);
}

function wc(t) {
  return tok(t).length;
}

function jaccard(a, b) {
  const sa = new Set(tok(a));
  const sb = new Set(tok(b));
  let inter = 0;
  for (const w of sa) if (sb.has(w)) inter++;
  const u = sa.size + sb.size - inter;
  return u ? inter / u : 0;
}

function normGeo(t) {
  let x = t;
  for (const g of GEO) x = x.split(g).join("{GEO}");
  return x;
}

const cache = {};

function localBundle(id) {
  const c = id === "tel-aviv" ? getTelAvivPilotPageContent() : getLocationPilotPageContent(id);
  const bundle = {
    hero: `${c.hero.h1}\n${c.hero.lead}\n${c.hero.subLead}`,
    localSection: [
      c.localNationwide.title,
      ...c.localNationwide.paragraphs,
      ...c.localNationwide.examples.map((e) => `${e.title} ${e.text}`),
    ].join("\n"),
    servicesIntro: `${c.services.title}\n${c.services.intro}`,
    business: c.businessTypes.items.map((i) => `${i.title} ${i.text}`).join("\n"),
    faq: c.faq.map((f) => `${f.q}\n${f.a}`).join("\n"),
    localAll: "",
  };
  bundle.localAll = [bundle.hero, bundle.servicesIntro, bundle.localSection, bundle.business, bundle.faq].join("\n");
  cache[id] = bundle;
  return bundle;
}

for (const id of IDS) localBundle(id);

function matrix(fn) {
  const m = {};
  for (const a of IDS) {
    m[a] = {};
    for (const b of IDS) m[a][b] = a === b ? 1 : jaccard(fn(a), fn(b));
  }
  return m;
}

const stats = {};
for (const id of IDS) {
  const b = cache[id];
  stats[id] = {
    localWords: wc(b.localAll),
    heroWords: wc(b.hero),
    localSectionWords: wc(b.localSection),
    faqWords: wc(b.faq),
    businessWords: wc(b.business),
  };
}

function countSharedFaqQuestions() {
  const allQs = {};
  for (const id of WAVE1) {
    for (const item of WAVE1_PILOT_FAQ[id]) {
      allQs[item.q] = allQs[item.q] ?? [];
      allQs[item.q].push(id);
    }
  }
  const shared = Object.entries(allQs)
    .filter(([, cities]) => cities.length > 1)
    .map(([q, cities]) => ({ q, cities, count: cities.length }))
    .sort((a, b) => b.count - a.count);
  return { sharedCount: shared.length, shared, identicalAnswerPairs: shared.filter((s) => s.count === 6) };
}

const payload = {
  method: "Jaccard על מילים מתוך קבצי המקור (wave1 + tel-aviv content) — זהה ל-HTML המרונדר.",
  wordStats: stats,
  matrices: {
    localAll: matrix((id) => cache[id].localAll),
    localNormalized: matrix((id) => normGeo(cache[id].localAll)),
    localSectionOnly: matrix((id) => cache[id].localSection),
    faqOnly: matrix((id) => cache[id].faq),
    heroOnly: matrix((id) => cache[id].hero),
    businessOnly: matrix((id) => cache[id].business),
  },
  wave1PairAverages: {},
  faqOverlap: countSharedFaqQuestions(),
};

for (const key of ["localAll", "localNormalized", "faqOnly", "businessOnly"]) {
  const m = payload.matrices[key];
  let sum = 0;
  let n = 0;
  for (const a of WAVE1) {
    for (const b of WAVE1) {
      if (a < b) {
        sum += m[a][b];
        n++;
      }
    }
  }
  payload.wave1PairAverages[key] = n ? sum / n : 0;
}

writeFileSync(join(OUT, "source-similarity-after-refinement.json"), JSON.stringify(payload, null, 2));
console.log("Wrote", join(OUT, "source-similarity-after-refinement.json"));
console.log("wave1 faqOnly avg", payload.wave1PairAverages.faqOnly?.toFixed(3));
console.log("shared FAQ questions across 2+ cities:", payload.faqOverlap.sharedCount);