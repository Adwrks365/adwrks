import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { inferBusinessNameFromSite } from "./business-name-inference";
import { phrasesFromFixture, profileFromFixture } from "@/lib/site-check/fixtures/visibility-regression-pages";
import { REGRESSION_SITE_FIXTURES } from "@/lib/site-check/fixtures/visibility-regression-html";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { defaultPickerValue } from "@/lib/search-visibility/israel-search-locations";
import { normalizeBrandComparable } from "./brand-identity";

const sovFixture = REGRESSION_SITE_FIXTURES.find((f) => f.id === "sov-spa")!;

describe("inferBusinessProfile SOV SPA (production-shaped HTML)", () => {
  it("matches expected brand, area, offerings, search city, and phrases", () => {
    const profile = profileFromFixture(sovFixture);
    assert.equal(normalizeBrandComparable(profile.businessName ?? ""), normalizeBrandComparable("S.O.V Beauty Spa"));
    assert.ok(profile.serviceAreas.some((a) => a.includes("רמת גן")));
    assert.equal(
      defaultPickerValue(profile.serviceAreas, profile.targetMarket.countryCode, profile.physicalLocation),
      "city:1008004",
    );

    const core = profile.offerings.find((o) => o.includes("עיסוי ראש יפני"));
    assert.ok(core, profile.offerings.join(" | "));

    const phrases = phrasesFromFixture(sovFixture);
    assert.equal(phrases.length, 3);
    assert.match(phrases[0]!.text, /עיסוי ראש יפני/);
    for (const p of phrases) {
      assert.ok(!discoveryQueryIncludesBrand(p.text, profile.businessName, profile.domain), p.text);
    }
  });
});

describe("inferBusinessNameFromSite", () => {
  it("ignores single-segment SEO title", () => {
    const page: AnalyzablePage = {
      url: "https://example.test/",
      label: "בית",
      role: "home",
      parsed: parsePageHtml(
        `<html><head><title>עיסוי ראש יפני ברמת גן</title></head><body><h1>עיסוי ראש יפני ברמת גן</h1></body></html>`,
        "https://example.test/",
      ),
      headerRobots: "",
      truncated: false,
      readable: true,
      isEntry: true,
    };
    const r = inferBusinessNameFromSite({ pages: [page], jsonLdName: null });
    assert.equal(r.name, null);
  });
});