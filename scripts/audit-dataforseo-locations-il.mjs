/**
 * Free API: GET /v3/serp/google/locations/il
 * Validates curated DATAFORSEO_IL_CITIES + country code; writes JSON snapshot for tests.
 *
 *   set DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD
 *   node scripts/audit-dataforseo-locations-il.mjs
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CURATED = join(ROOT, "web/src/lib/search-visibility/data/dataforseo-locations-il.ts");
const OUT_JSON = join(ROOT, "web/src/lib/search-visibility/data/dataforseo-locations-il.json");
const OUT_REPORT = join(ROOT, "migration-audit/site-check/DATAFORSEO_LOCATIONS_IL_AUDIT.json");

const login = process.env.DATAFORSEO_LOGIN?.trim();
const password = process.env.DATAFORSEO_PASSWORD?.trim();
if (!login || !password) {
  console.error("Missing DATAFORSEO_LOGIN or DATAFORSEO_PASSWORD");
  process.exit(1);
}

const auth = Buffer.from(`${login}:${password}`).toString("base64");
const res = await fetch("https://api.dataforseo.com/v3/serp/google/locations/il", {
  headers: { Authorization: `Basic ${auth}` },
});
if (!res.ok) {
  console.error("Fetch failed", res.status, await res.text());
  process.exit(1);
}
const json = await res.json();
const rows = json.tasks?.[0]?.result ?? [];
const cities = rows.filter((r) => r.location_type === "City" && r.country_iso_code === "IL");
const country = rows.find((r) => r.location_type === "Country" && r.country_iso_code === "IL");

const byCode = new Map(cities.map((c) => [c.location_code, c.location_name]));
const byName = (needle) =>
  cities.filter((c) => c.location_name?.toLowerCase().includes(needle.toLowerCase()));

const spotNames = ["Ramat Gan", "Jerusalem", "Tel Aviv", "Haifa", "Karmiel", "Carmiel"];
const spot = {};
for (const name of spotNames) {
  spot[name] = byName(name).map((c) => ({
    code: c.location_code,
    name: c.location_name,
  }));
}

const curatedCodes = [...readFileSync(CURATED, "utf8").matchAll(/code:\s*(\d+)/g)].map((m) =>
  Number(m[1]),
);
const curatedUnique = [...new Set(curatedCodes)].filter((c) => c !== 2376);
const mismatches = [];
for (const code of curatedUnique) {
  if (!byCode.has(code)) {
    mismatches.push({ code, issue: "missing_from_api" });
  }
}

mkdirSync(dirname(OUT_JSON), { recursive: true });
writeFileSync(
  OUT_JSON,
  JSON.stringify(
    {
      source: "https://api.dataforseo.com/v3/serp/google/locations/il",
      syncedAt: new Date().toISOString(),
      countryCode: country?.location_code ?? null,
      cities: cities.map((r) => ({
        code: r.location_code,
        nameEn: r.location_name?.split(",")[0]?.trim() ?? r.location_name,
        fullName: r.location_name,
      })),
    },
    null,
    2,
  ),
);

const report = {
  syncedAt: new Date().toISOString(),
  apiCostUsd: json.cost ?? 0,
  country: country
    ? { code: country.location_code, name: country.location_name }
    : null,
  cityCount: cities.length,
  spotChecks: spot,
  curatedMismatchCount: mismatches.length,
  curatedMismatches: mismatches,
  glIeNote:
    "check_url gl=IE (Ireland ISO) is unrelated to location_code 2376 Israel; audit whether check_url query params are illustrative only.",
};
mkdirSync(dirname(OUT_REPORT), { recursive: true });
writeFileSync(OUT_REPORT, JSON.stringify(report, null, 2));
console.log(`Wrote ${OUT_JSON} (${cities.length} cities)`);
console.log(`Wrote ${OUT_REPORT}`);
if (mismatches.length) {
  console.error("Curated/API mismatches:", mismatches);
  process.exit(2);
}