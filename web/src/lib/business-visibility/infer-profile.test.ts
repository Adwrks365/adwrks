import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { brandHintFromOfferings, inferBusinessNameFromSite } from "./business-name-inference";
import { phrasesFromFixture, profileFromFixture } from "@/lib/site-check/fixtures/visibility-regression-pages";
import { REGRESSION_SITE_FIXTURES } from "@/lib/site-check/fixtures/visibility-regression-html";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { defaultPickerValue } from "@/lib/search-visibility/israel-search-locations";
import { formatServiceAreasForDisplay } from "./format-service-areas-display";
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

describe("inferBusinessProfile express-hovalot fixture", () => {
  it("brand, activity area, and local phrases", () => {
    const fixture = REGRESSION_SITE_FIXTURES.find((f) => f.id === "express-hovalot")!;
    const profile = profileFromFixture(fixture);
    assert.match(profile.businessName ?? "", /אקספרס הובלות/);
    assert.equal(profile.verifyBusinessName, false);
    assert.equal(formatServiceAreasForDisplay(profile.serviceAreas, profile.audienceRegions), "ירושלים והסביבה");

    const phrases = phrasesFromFixture(fixture);
    assert.equal(phrases.length, 3);
    for (const p of phrases) {
      assert.ok(!discoveryQueryIncludesBrand(p.text, profile.businessName, profile.domain), p.text);
      assert.match(p.text, /ירושלים/);
      assert.match(p.text, /הובל/);
    }
  });
});

describe("inferBusinessNameFromSite", () => {
  it("rejects emoji-prefixed About heading as brand", () => {
    const homeHtml = `<html><head><title>הובלות בירושלים – אקספרס הובלות</title></head><body><h1>✅ אודות</h1></body></html>`;
    const home: AnalyzablePage = {
      url: "https://express-hovalot.co.il/",
      label: "בית",
      role: "home",
      parsed: parsePageHtml(homeHtml, "https://express-hovalot.co.il/"),
      headerRobots: "",
      truncated: false,
      readable: true,
      isEntry: true,
    };
    const r = inferBusinessNameFromSite({ pages: [home], jsonLdName: null, homeHtml });
    assert.notEqual(r.name, "אודות");
    assert.notEqual(r.name, "✅ אודות");
    if (r.name) assert.match(r.name, /אקספרס|הובלות/i);
  });

  it("never treats About nav label as business name", () => {
    const page: AnalyzablePage = {
      url: "https://example.test/אודות/",
      label: "אודות",
      role: "inner",
      parsed: parsePageHtml(`<html><head><title>אודות</title></head><body><h1>אודות</h1></body></html>`, "https://example.test/אודות/"),
      headerRobots: "",
      truncated: false,
      readable: true,
      isEntry: false,
    };
    const home: AnalyzablePage = {
      url: "https://example.test/",
      label: "בית",
      role: "home",
      parsed: parsePageHtml(
        `<html><head><title>שירותים בירושלים – אקספרס הובלות</title><meta property="og:site_name" content="אקספרס הובלות" /></head><body></body></html>`,
        "https://example.test/",
      ),
      headerRobots: "",
      truncated: false,
      readable: true,
      isEntry: true,
    };
    const homeHtml = `<html><head><title>שירותים בירושלים – אקספרס הובלות</title><meta property="og:site_name" content="אקספרס הובלות" /></head><body></body></html>`;
    const r = inferBusinessNameFromSite({ pages: [home, page], jsonLdName: null, homeHtml });
    assert.match(r.name ?? "", /אקספרס/);
    assert.notEqual(r.name, "אודות");
  });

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

describe("brandHintFromOfferings", () => {
  it("extracts moving brand from apartment service line", () => {
    assert.equal(brandHintFromOfferings(["אקספרס הובלות לדירות", "הובלת דירה"]), "אקספרס הובלות");
  });
});