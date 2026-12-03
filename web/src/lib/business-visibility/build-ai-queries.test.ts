import assert from "node:assert/strict";
import test from "node:test";
import { buildAiQueries, questionKey } from "./build-ai-queries";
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
  const queries = buildAiQueries({ ...profile, offerings: ["דיגיטל", "בניית קמפיינים"] }, "he");
  assert.equal(queries.length, 3);
  const discovery = queries.filter((q) => q.kind !== "brand_recognition");
  for (const q of discovery) {
    assert.ok(!q.query.includes("Example Co"));
    assert.ok(!q.query.includes("example.co.il"));
  }
  assert.match(queries.at(-1)!.query, /Example Co/);
});

test("one service yields one customer question", () => {
  const queries = buildAiQueries(profile, "he");
  assert.deepEqual(
    queries.map((q) => q.kind),
    ["discovery_problem", "brand_recognition"],
  );
});

test("SEO-title offerings do not produce near-identical questions", () => {
  const live: BusinessProfile = {
    ...profile,
    businessModel: "local",
    businessName: "הובלות בירושלים – אקספרס הובלות לדירות",
    domain: "express-hovalot.co.il",
    offerings: [
      "הובלות בירושלים – אקספרס הובלות לדירות",
      "הובלות בירושלים",
      "הובלת דירה בירושלים",
      "הובלות דירה",
      "הובלות קטנות בירושלים",
    ],
    serviceAreas: ["ירושלים"],
  };
  const queries = buildAiQueries(live, "he");
  const discovery = queries.filter((q) => q.kind !== "brand_recognition").map((q) => q.query);
  assert.equal(discovery.length, 2);
  assert.notEqual(questionKey(discovery[0]!), questionKey(discovery[1]!));
  for (const q of discovery) assert.ok(!q.includes("אקספרס"), q);
  assert.equal(discovery.filter((q) => /הובל(ת|ות) דירה/.test(q)).length, 1, discovery.join(" | "));
  assert.match(queries.at(-1)!.query, /אקספרס הובלות לדירות/);
});

test("buildAiQueries prefers user-approved phrases for discovery", () => {
  const local: BusinessProfile = {
    ...profile,
    businessModel: "local",
    businessName: "SOV BEAUTY SPA",
    domain: "sov-spa.co.il",
    offerings: ["עיסוי ראש יפני", "טיפולי פנים"],
    serviceAreas: ["תל אביב"],
  };
  const queries = buildAiQueries(local, "he", ["עיסוי ראש יפני", "ספא ראש יפני תל אביב"]);
  const discovery = queries.filter((q) => q.kind !== "brand_recognition").map((q) => q.query);
  assert.equal(discovery.length, 2);
  assert.match(discovery[0]!, /עיסוי ראש יפני/);
  assert.match(discovery[1]!, /ספא ראש/);
  for (const q of discovery) assert.ok(!/\bspa\b/i.test(q) || /ספא ראש/.test(q));
});

test("questionKey treats איזה and אילו as the same question", () => {
  assert.equal(
    questionKey("איזה חברות מומלצות להובלות בירושלים?"),
    questionKey("אילו חברות מומלצות להובלות בירושלים"),
  );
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
  assert.match(discovery[0]!.query, /הובלות/);
  assert.ok(!discovery[0]!.query.includes("אקספרס"));
});