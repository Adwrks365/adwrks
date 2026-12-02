/** Inventory of geographic URLs vs pilot gates — rollout planning. */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { LOCATION_ROUTES } from "../src/lib/pages/locations/paths.ts";
import {
  LOCATION_PILOT_WAVE1_HE,
  LOCATION_PILOT_WAVE2_REGION_HE,
} from "../src/lib/pages/locations/pilot/location-pilot-gate.ts";
import { locationSitemapPaths } from "../src/lib/pages/locations/registry.ts";
import { isDeferredEnLocationRouteId } from "../src/lib/pages/locations/paths.ts";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit");
mkdirSync(OUT, { recursive: true });

const cities = LOCATION_ROUTES.filter((r) => r.kind === "city");
const regions = LOCATION_ROUTES.filter((r) => r.kind === "region");
const hub = LOCATION_ROUTES.filter((r) => r.kind === "hub");

const row = (r) => ({
  id: r.id,
  kind: r.kind,
  he: r.he,
  en: r.en,
  hePilot: r.kind === "city" ? LOCATION_PILOT_WAVE1_HE.has(r.id) : LOCATION_PILOT_WAVE2_REGION_HE.has(r.id),
  enDeferred: isDeferredEnLocationRouteId(r.id),
});

const report = {
  generatedAt: new Date().toISOString(),
  totals: {
    hub: hub.length,
    regions: regions.length,
    cities: cities.length,
    geographicPages: hub.length + regions.length + cities.length,
    sitemapHe: locationSitemapPaths("he").length,
    sitemapEn: locationSitemapPaths("en").length,
  },
  wave3HeCitiesPending: cities
    .map((c) => c.id)
    .filter((id) => !LOCATION_PILOT_WAVE1_HE.has(id)),
  entities: LOCATION_ROUTES.map(row),
};

writeFileSync(join(OUT, "nationwide-location-inventory.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.totals, null, 2));
console.log("wave3 pending cities:", report.wave3HeCitiesPending.length);