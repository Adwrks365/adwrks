import assert from "node:assert/strict";
import { describe, it, before, after } from "node:test";
import { runVisibilityCheck } from "./run-visibility-check";

const baseEnv = { ...process.env };

describe("runVisibilityCheck search location (mock)", () => {
  before(() => {
    delete process.env.VERCEL_ENV;
    process.env.SEARCH_VISIBILITY_PROVIDER = "mock";
    process.env.BUSINESS_VISIBILITY_DEMO_SCENARIO = "express_clarity";
  });

  after(() => {
    process.env = { ...baseEnv };
  });

  const common = {
    locale: "he" as const,
    domain: "example.co.il",
    homeUrl: "https://example.co.il/",
    siteKind: "service" as const,
    queries: ["בדיקה"],
    country: "IL",
    language: "he",
    device: "mobile" as const,
    partialScan: false,
    demoScenario: "express_hovalot",
  };

  it("Jerusalem — report code matches provider location", async () => {
    const report = await runVisibilityCheck({
      ...common,
      searchLocation: { granularity: "city", locationCode: 1007978, cityLabel: "ירושלים" },
    });
    assert.ok(report);
    assert.equal(report!.providerLocationCode, 1007978);
    assert.equal(report!.locationLabel, "ירושלים, ישראל");
  });

  it("countrywide — IL country code", async () => {
    const report = await runVisibilityCheck({
      ...common,
      searchLocation: { granularity: "country" },
    });
    assert.ok(report);
    assert.equal(report!.providerLocationCode, 2376);
    assert.equal(report!.locationLabel, "ישראל");
    assert.equal(report!.searchGranularity, "country");
  });
});