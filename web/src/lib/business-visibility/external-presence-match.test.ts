import assert from "node:assert/strict";
import test from "node:test";
import { evaluatePublicPresenceMatch } from "./external-presence-match";
import type { BusinessProfile } from "./types";

const profile: BusinessProfile = {
  homeUrl: "https://express-hovalot.co.il/",
  businessName: "אקספרס הובלות",
  domain: "express-hovalot.co.il",
  businessModel: "local",
  offerings: ["הובלות דירה", "הובלות קטנות"],
  serviceAreas: ["ירושלים"],
  audience: null,
  siteLanguages: ["he"],
  targetMarket: { countryCode: "IL", countryLabel: "ישראל", searchLanguage: "he", label: "ישראל" },
  alternateMarkets: [],
  needsMarketConfirmation: false,
  marketQuestion: null,
  confidence: "medium",
  evidence: [],
};

test("name and city alone are not verified", () => {
  const m = evaluatePublicPresenceMatch({
    url: "https://reviews.example/ירושלים-הובלות",
    title: "אקספרס הובלות — ירושלים",
    profile,
  });
  assert.equal(m.verified, false);
  assert.ok(m.signals.includes("name"));
});

test("name plus offering verifies", () => {
  const m = evaluatePublicPresenceMatch({
    url: "https://articles.example/movers",
    title: "אקספרס הובלות — הובלות דירה בירושלים",
    profile,
  });
  assert.equal(m.verified, true);
});