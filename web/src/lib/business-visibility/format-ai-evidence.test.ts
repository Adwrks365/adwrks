import assert from "node:assert/strict";
import test from "node:test";
import { classifyAnswerSignals } from "./ai-answer-classify";
import { formatMentionEvidenceForDisplay } from "./format-ai-evidence";
import { businessMentionAliases } from "./mention-aliases";

test("formatMentionEvidenceForDisplay strips markdown and urls", () => {
  const text = "1. **Yam Spa** — https://example.com/very/long/path?utm=1 טיפולים";
  const aliases = businessMentionAliases("SOV BEAUTY SPA", "sov-spa.co.il");
  const out = formatMentionEvidenceForDisplay(text, "1. **Yam Spa** — https://example.com/very/long/path", aliases);
  assert.ok(out);
  assert.ok(!out!.includes("http"));
  assert.ok(!out!.includes("**"));
});

test("customer-friendly copy when business absent", () => {
  const answer = "מומלצים: Yam Spa ברמת גן ו-Head Spa Eilat.";
  const signals = classifyAnswerSignals({
    text: answer,
    domain: "sov-spa.co.il",
    businessName: "SOV BEAUTY SPA",
    kind: "discovery_problem",
    locale: "he",
    officialSiteCited: false,
    apiCitations: [],
  });
  assert.equal(signals.businessMentioned, false);
  assert.match(signals.verdictReason, /לא הופיע העסק שלכם/);
  assert.match(signals.verdictReason, /(Yam Spa|Head Spa|Eilat)/);
});

test("lists business named alongside competitors without explicit recommendation", () => {
  const answer = "מומלצים: Yam Spa ברמת גן, SOV BEAUTY SPA ו-Head Spa Eilat.";
  const signals = classifyAnswerSignals({
    text: answer,
    domain: "sov-spa.co.il",
    businessName: "SOV BEAUTY SPA",
    kind: "discovery_problem",
    locale: "he",
    officialSiteCited: false,
    apiCitations: [],
    expectedCountryLabel: "ישראל",
  });
  assert.equal(signals.businessMentioned, true);
  assert.equal(signals.businessListed, true);
  assert.equal(signals.businessRecommended, false);
});

test("distinguishes listed vs recommended wording", () => {
  const listed = "רשימה:\n1. אקספרס הובלות — שירות מקומי.";
  const signals = classifyAnswerSignals({
    text: listed,
    domain: "express-hovalot.co.il",
    businessName: "אקספרס הובלות",
    kind: "discovery_problem",
    locale: "he",
    officialSiteCited: false,
    apiCitations: [],
  });
  assert.equal(signals.businessListed, true);
  assert.match(signals.verdictReason, /רשימת אפשרויות/);
});