import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildAiQueries } from "./build-ai-queries";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import {
  phrasesFromFixture,
  profileFromFixture,
} from "@/lib/site-check/fixtures/visibility-regression-pages";
import { REGRESSION_SITE_FIXTURES } from "@/lib/site-check/fixtures/visibility-regression-html";

const SCENARIOS = REGRESSION_SITE_FIXTURES.filter((f) =>
  ["sov-spa", "express-hovalot", "adwrks", "store", "saas"].includes(f.id),
).map((fixture) => ({
  id: fixture.id,
  locale: fixture.locale,
  profile: profileFromFixture(fixture),
  phrases: phrasesFromFixture(fixture).map((p) => p.text),
}));

describe("business visibility AI regression (mock-safe)", () => {
  for (const scenario of SCENARIOS) {
    it(`${scenario.id} (${scenario.locale}) builds discovery without brand leak`, () => {
      const queries = buildAiQueries(scenario.profile, scenario.locale, scenario.phrases);
      const discovery = queries.filter((q) => q.kind !== "brand_recognition");
      assert.ok(discovery.length >= 1, queries.map((q) => q.query).join(" | "));
      for (const q of discovery) {
        assert.ok(
          !discoveryQueryIncludesBrand(q.query, scenario.profile.businessName, scenario.profile.domain),
          q.query,
        );
      }
      const brand = queries.find((q) => q.kind === "brand_recognition");
      assert.ok(brand);
      assert.ok(brand.query.includes(scenario.profile.businessName?.split(/\s/)[0] ?? scenario.profile.domain));
    });
  }
});