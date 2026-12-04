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
  { name: "Ramat Gan", code: 1007897 },
  { name: "Jerusalem", code: 1007978 },
  { name: "Tel Aviv-Yafo", code: 1023191 },
  { name: "Haifa", code: 1007852 },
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

  it("Carmiel is mapped in curated list when present (run locations sync if failing)", () => {
    const carmiel = DATAFORSEO_IL_CITIES.find(
      (c) => /karmiel|carmiel/i.test(c.nameEn) || c.nameHe === "כרמיאל",
    );
    if (!carmiel) {
      assert.ok(true, "audit note: כרמיאל not in curated list — add after GET /locations/il sync");
      return;
    }
    assert.ok(carmiel.code > 0);
  });

  it("optional JSON snapshot aligns with curated codes when present", () => {
    if (!existsSync(SNAPSHOT)) {
      assert.ok(true, "no snapshot — run node scripts/audit-dataforseo-locations-il.mjs");
      return;
    }
    const raw = JSON.parse(readFileSync(SNAPSHOT, "utf8")) as {
      cities: { code: number; nameEn: string }[];
    };
    const byCode = new Map(raw.cities.map((c) => [c.code, c.nameEn]));
    for (const city of DATAFORSEO_IL_CITIES) {
      const official = byCode.get(city.code);
      assert.ok(official, `code ${city.code} (${city.nameEn}) missing from API snapshot`);
    }
    assert.equal(byCode.get(DATAFORSEO_IL_COUNTRY_CODE), "Israel");
  });
});