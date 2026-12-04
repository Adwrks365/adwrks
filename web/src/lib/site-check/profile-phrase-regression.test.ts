import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { discoveryQueryIncludesBrand } from "@/lib/business-visibility/mention-aliases";
import { phrasesFromFixture, profileFromFixture } from "./fixtures/visibility-regression-pages";
import { REGRESSION_SITE_FIXTURES } from "./fixtures/visibility-regression-html";

describe("profile phrase regression (from site HTML)", () => {
  for (const fixture of REGRESSION_SITE_FIXTURES) {
    it(`${fixture.id}: inferred phrases without brand or domain leak`, () => {
      const profile = profileFromFixture(fixture);
      const phrases = phrasesFromFixture(fixture);
      assert.ok(phrases.length >= 1, fixture.id);
      for (const row of phrases) {
        assert.ok(
          !discoveryQueryIncludesBrand(row.text, profile.businessName, profile.domain),
          `${fixture.id}: ${row.text}`,
        );
      }
    });
  }
});