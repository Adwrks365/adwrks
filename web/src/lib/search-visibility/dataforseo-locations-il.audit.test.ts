import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  DATAFORSEO_IL_CITIES,
  DATAFORSEO_IL_COUNTRY_CODE,
} from "./data/dataforseo-locations-il";

const SNAPSHOT = join(
  process.cwd(),
  "src/lib/search-visibility/data/dataforseo-locations-il.json",
);

/** Spot-check codes used in production regressions — refresh via scripts/audit-dataforseo-locations-il.mjs */
const SPOT_CHECK_EN = [
  { name: "Ramat Gan", code: 1008004 },
  { name: "Jerusalem", code: 1007978 },
  { name: "Tel Aviv-Yafo", code: 1008006 },
  { name: "Haifa", code: 1007973 },
  { name: "Karmiel", code: 1008012 },
];

describe("DataForSEO IL location codes (curated)", () => {
  it("country code matches Israel (2376)", () => {
    assert.equal(DATAFORSEO_IL_COUNTRY_CODE, 2376);
  });

  it("curated city codes are unique", () => {
    const codes = DATAFORSEO_IL_CITIES.map((c) => c.code);
    assert.equal(new Set(codes).size, codes.length);
  });

  for (const spot of SPOT_CHECK_EN) {
    it(`spot-check ${spot.name} → ${spot.code}`, () => {
      const hit = DATAFORSEO_IL_CITIES.find((c) => c.code === spot.code);
      assert.ok(hit, `missing curated entry for ${spot.name}`);
      assert.match(hit.nameEn, new RegExp(spot.name.split("-")[0]!.trim(), "i"));
    });
  }

  it("Karmiel is in curated list", () => {
    const carmiel = DATAFORSEO_IL_CITIES.find((c) => c.code === 1008012);
    assert.ok(carmiel);
    assert.equal(carmiel!.nameHe, "כרמיאל");
  });

  it("optional JSON snapshot aligns with curated codes when present", () => {
    if (!existsSync(SNAPSHOT)) {
      assert.ok(true, "no snapshot — run node scripts/audit-dataforseo-locations-il.mjs");
      return;
    }
    const raw = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as {
      countryCode: number | null;
      cities: { code: number; nameEn: string }[];
    };
    assert.equal(raw.countryCode, DATAFORSEO_IL_COUNTRY_CODE);
    const byCode = new Map(raw.cities.map((c) => [c.code, c.nameEn]));
    for (const city of DATAFORSEO_IL_CITIES) {
      const official = byCode.get(city.code);
      assert.ok(official, `code ${city.code} (${city.nameEn}) missing from API snapshot`);
    }
  });
});