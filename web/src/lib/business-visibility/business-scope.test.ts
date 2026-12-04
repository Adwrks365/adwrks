import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { profileFromFixture, phrasesFromFixture } from "@/lib/site-check/fixtures/visibility-regression-pages";
import { REGRESSION_SITE_FIXTURES } from "@/lib/site-check/fixtures/visibility-regression-html";
import { defaultPickerValue } from "@/lib/search-visibility/israel-search-locations";

function fixture(id: string) {
  return REGRESSION_SITE_FIXTURES.find((f) => f.id === id)!;
}

describe("business scope acceptance (HTML fixtures)", () => {
  it("adwrks: nationwide services without Jerusalem in default phrases", () => {
    const profile = profileFromFixture(fixture("adwrks"));
    assert.equal(profile.businessModel, "services");
    assert.ok(profile.serviceAreas.some((a) => /ישראל/i.test(a)));
    assert.ok(!profile.serviceAreas.includes("ירושלים"));
    assert.equal(defaultPickerValue(profile.serviceAreas, "IL", profile.physicalLocation), "country");
    const phrases = phrasesFromFixture(fixture("adwrks"));
    assert.ok(phrases.length >= 1);
    assert.ok(phrases.some((p) => /קידום|שיווק/i.test(p.text)));
    for (const p of phrases) {
      assert.ok(!/ירושלים/.test(p.text), p.text);
    }
  });

  it("sov-spa: local Ramat Gan with central audience hint", () => {
    const profile = profileFromFixture(fixture("sov-spa"));
    assert.equal(profile.businessModel, "local");
    assert.equal(profile.physicalLocation, "רמת גן");
    assert.ok(profile.audienceRegions?.includes("המרכז"));
    assert.equal(defaultPickerValue(profile.serviceAreas, "IL", profile.physicalLocation), "city:1007897");
    const phrases = phrasesFromFixture(fixture("sov-spa"));
    assert.equal(phrases.length, 3);
    assert.match(phrases[0]!.text, /עיסוי ראש יפני/);
    assert.ok(phrases.some((p) => /עיסוי ראש עם מים/.test(p.text)));
    assert.ok(phrases.some((p) => /ספא ראש יפני/.test(p.text) && /במרכז/.test(p.text)));
  });

  it("express-hovalot: Jerusalem service area", () => {
    const profile = profileFromFixture(fixture("express-hovalot"));
    assert.equal(profile.businessModel, "local");
    assert.ok(profile.serviceAreas.some((a) => a.includes("ירושלים")));
  });

  it("store: no auto city from office footer", () => {
    const profile = profileFromFixture(fixture("store"));
    assert.equal(profile.businessModel, "store");
    assert.ok(!profile.serviceAreas.includes("תל אביב"));
    const phrases = phrasesFromFixture(fixture("store"));
    for (const p of phrases) {
      assert.ok(!/תל אביב/.test(p.text), p.text);
    }
  });

  it("saas: no city from office footer", () => {
    const profile = profileFromFixture(fixture("saas"));
    assert.equal(profile.businessModel, "saas");
    const phrases = phrasesFromFixture(fixture("saas"));
    for (const p of phrases) {
      assert.ok(!/haifa|חיפה/i.test(p.text), p.text);
    }
  });
});