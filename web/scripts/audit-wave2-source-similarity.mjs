/** Wave 2 region pilot content similarity (Jaccard diagnostic). */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getLocationPilotPageContent } from "../src/lib/pages/locations/pilot/location-pilot-registry";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/wave2-pilot-audit");
mkdirSync(OUT, { recursive: true });

const WAVE2 = ["north", "krayot", "sharon", "center", "south", "jerusalem-area"];
const CROSS = ["haifa", "jerusalem", "tel-aviv", "ramat-gan", "netanya"];

const GEO = [
  "צפון",
  "גליל",
  "שרון",
  "מרכז",
  "גוש דן",
  "דרום",
  "הקריות",
  "ירושלים",
  "הסביבה",
  "בכל הארץ",
  "חיפה",
  "נתניה",
  "תל אביב",
  "רמת גן",
];

function tok(t) {
  return t.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 1);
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

function bundle(id) {
  const c = getLocationPilotPageContent(id);
  if (!c) throw new Error(`no pilot ${id}`);
  const regionalIntro = c.regionCities?.intro ?? "";
  const localAll = [
    c.hero.h1,
    c.hero.lead,
    c.services.intro,
    c.localNationwide.title,
    ...c.localNationwide.paragraphs,
    regionalIntro,
    c.businessTypes.items.map((i) => i.text).join(" "),
    c.faq.map((f) => `${f.q} ${f.a}`).join(" "),
  ].join("\n");
  return { localAll, faqOnly: c.faq.map((f) => `${f.q}\n${f.a}`).join("\n"), businessOnly: c.businessTypes.items.map((i) => i.text).join("\n") };
}

const data = Object.fromEntries(WAVE2.map((id) => [id, bundle(id)]));

function avgMatrix(keys, pick) {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      sum += jaccard(pick(keys[i]), pick(keys[j]));
      n++;
    }
  }
  return n ? sum / n : 0;
}

const wave2PairAverages = {
  localAll: avgMatrix(WAVE2, (id) => data[id].localAll),
  localNormalized: avgMatrix(WAVE2, (id) => normGeo(data[id].localAll)),
  faqOnly: avgMatrix(WAVE2, (id) => data[id].faqOnly),
  businessOnly: avgMatrix(WAVE2, (id) => data[id].businessOnly),
};

const crossPairs = [];
for (const r of WAVE2) {
  for (const c of CROSS) {
    const city = bundle(c);
    crossPairs.push({
      region: r,
      city: c,
      localAll: jaccard(data[r].localAll, city.localAll),
      faqOnly: jaccard(data[r].faqOnly, city.faqOnly),
    });
  }
}

const faqQuestions = {};
for (const id of WAVE2) {
  const c = getLocationPilotPageContent(id);
  for (const item of c?.faq ?? []) {
    faqQuestions[item.q] = faqQuestions[item.q] ?? [];
    faqQuestions[item.q].push(id);
  }
}
const faqOverlap = Object.entries(faqQuestions)
  .filter(([, pages]) => pages.length >= 2)
  .map(([q, pages]) => ({ q, cities: pages, count: pages.length }));

const report = { wave2PairAverages, crossPairs, faqOverlap: { sharedCount: faqOverlap.length, shared: faqOverlap } };
writeFileSync(join(OUT, "source-similarity.json"), JSON.stringify(report, null, 2));
console.log("Wrote", join(OUT, "source-similarity.json"));
console.log("wave2 faqOnly avg", wave2PairAverages.faqOnly.toFixed(3));
console.log("shared FAQ across 2+ regions:", faqOverlap.length);