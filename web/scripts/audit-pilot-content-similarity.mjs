/**
 * Pilot hero-lead similarity audit — flags near-duplicate EN/HE leads across entities.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PILOT_DIR = join(dirname(fileURLToPath(import.meta.url)), "../src/lib/pages/locations/pilot");
const files = readdirSync(PILOT_DIR).filter((f) => f.endsWith("-en.ts") && (f.includes("wave") || f === "tel-aviv-pilot-en.ts"));

function tokenize(s) {
  return s.toLowerCase().replace(/[^\w\s]/g, " ").split(/\s+/).filter(Boolean);
}

function jaccard(a, b) {
  const A = new Set(tokenize(a));
  const B = new Set(tokenize(b));
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  const union = A.size + B.size - inter;
  return union ? inter / union : 0;
}

const leads = [];
for (const file of files) {
  const text = readFileSync(join(PILOT_DIR, file), "utf8");
  const re = /lead:\s*\n?\s*"([^"]{40,})"/g;
  let m;
  while ((m = re.exec(text))) {
    leads.push({ file, lead: m[1].slice(0, 200) });
  }
}

const THRESHOLD = 0.72;
const pairs = [];
for (let i = 0; i < leads.length; i++) {
  for (let j = i + 1; j < leads.length; j++) {
    const score = jaccard(leads[i].lead, leads[j].lead);
    if (score >= THRESHOLD) pairs.push({ a: leads[i].file, b: leads[j].file, score: Number(score.toFixed(3)) });
  }
}

pairs.sort((x, y) => y.score - x.score);
console.log(JSON.stringify({ leadCount: leads.length, highSimilarityPairs: pairs.length, top: pairs.slice(0, 15) }, null, 2));
process.exit(pairs.length > 25 ? 1 : 0);