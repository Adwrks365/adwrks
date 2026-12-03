import assert from "node:assert/strict";
import test from "node:test";
import { brandFactsAlignWithProfile, classifyAnswerSignals, textRecommendsBusiness } from "./ai-answer-classify";

test("textRecommendsBusiness detects list recommendation", () => {
  const text = "1. **אקספרס הובלות** — שירות מקומי מומלץ בירושלים.";
  assert.ok(textRecommendsBusiness(text, "אקספרס הובלות", "express-hovalot.co.il"));
});

test("markdown emphasis alone is not a recommendation", () => {
  const text = "**אקספרס הובלות** מופיע בכותרת בלבד.";
  assert.equal(textRecommendsBusiness(text, "אקספרס הובלות", "express-hovalot.co.il"), false);
});

test("negated recommendation is ignored", () => {
  const text = "לא מומלץ לבחור ב**אקספרס הובלות** לעומת המתחרים.";
  assert.equal(textRecommendsBusiness(text, "אקספרס הובלות", "express-hovalot.co.il"), false);
});

test("brandFactsAlignWithProfile checks offerings from site", () => {
  assert.equal(
    brandFactsAlignWithProfile("מציעים עיסוי ראש יפני וטיפולי פנים בתל אביב.", {
      offerings: ["עיסוי ראש יפני", "טיפולי פנים"],
      serviceAreas: ["תל אביב"],
    }),
    true,
  );
  assert.equal(
    brandFactsAlignWithProfile("חברת תוכנה כללית ללא קשר לעיסויים או ספא. אין התאמה לשירותים מהאתר.", {
      offerings: ["עיסוי ראש יפני"],
      serviceAreas: ["תל אביב"],
    }),
    false,
  );
});

test("classifyAnswerSignals separates mention and citation", () => {
  const s = classifyAnswerSignals({
    text: "ראו https://example.co.il לפרטים.",
    domain: "example.co.il",
    businessName: "Example Co",
    kind: "discovery_problem",
    locale: "he",
    officialSiteCited: true,
    apiCitations: [],
  });
  assert.equal(s.officialSiteCited, true);
  assert.ok(s.verdictReason.length > 5);
});