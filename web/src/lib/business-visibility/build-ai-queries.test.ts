import assert from "node:assert/strict";
import test from "node:test";
import { buildAiQueries } from "./build-ai-queries";
import type { BusinessProfile } from "./types";

const profile: BusinessProfile = {
  businessName: "Example Co",
  domain: "example.co.il",
  homeUrl: "https://example.co.il/",
  businessModel: "services",
  offerings: ["דיגיטל"],
  audience: null,
  siteLanguages: ["he"],
  serviceAreas: [],
  targetMarket: { countryCode: "IL", countryLabel: "ישראל", searchLanguage: "he", label: "ישראל" },
  alternateMarkets: [],
  needsMarketConfirmation: false,
  marketQuestion: null,
  confidence: "high",
  evidence: [],
};

test("buildAiQueries avoids brand in discovery queries", () => {
  const queries = buildAiQueries(profile, "he");
  assert.equal(queries.length, 3);
  const discovery = queries.filter((q) => q.kind !== "brand_recognition");
  for (const q of discovery) {
    assert.ok(!q.query.includes("Example Co"));
    assert.ok(!q.query.includes("example.co.il"));
  }
  assert.match(queries[2]!.query, /Example Co/);
});

test("buildAiQueries uses service area for local customer questions", () => {
  const local: BusinessProfile = {
    ...profile,
    businessModel: "local",
    businessName: "אקספרס הובלות",
    domain: "express-hovalot.co.il",
    offerings: ["הובלות", "הובלות דירה"],
    serviceAreas: ["ירושלים"],
  };
  const queries = buildAiQueries(local, "he");
  const discovery = queries.filter((q) => q.kind !== "brand_recognition");
  assert.match(discovery[0]!.query, /ירושלים/);
  assert.match(discovery[0]!.query, /מומלצות/);
  assert.ok(!discovery[0]!.query.includes("אקספרס"));
});