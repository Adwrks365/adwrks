/**
 * Refresh web/src/lib/search-visibility/data/dataforseo-locations-il.json
 * from GET https://api.dataforseo.com/v3/serp/google/locations/il
 *
 * Requires DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD in env.
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "web/src/lib/search-visibility/data/dataforseo-locations-il.json");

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
const cities = rows
  .filter((r) => r.location_type === "City" && r.country_iso_code === "IL")
  .map((r) => ({
    code: r.location_code,
    nameEn: r.location_name?.split(",")[0]?.trim() ?? r.location_name,
    nameHe: null,
    aliases: [r.location_name?.split(",")[0]?.trim()].filter(Boolean),
  }));

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(
  OUT,
  JSON.stringify(
    {
      source: "https://api.dataforseo.com/v3/serp/google/locations/il",
      syncedAt: new Date().toISOString(),
      countryCode: 2376,
      cities,
    },
    null,
    2,
  ),
);
console.log(`Wrote ${cities.length} cities to ${OUT}`);