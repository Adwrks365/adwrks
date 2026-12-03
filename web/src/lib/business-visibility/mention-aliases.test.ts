import assert from "node:assert/strict";
import test from "node:test";
import { businessMentionAliases, discoveryQueryIncludesBrand, textMentionsBusiness } from "./mention-aliases";

test("textMentionsBusiness matches short brand in long-title profile", () => {
  const aliases = businessMentionAliases("הובלות בירושלים – אקספרס הובלות", "express-hovalot.co.il");
  const text = "בין החברות המקומיות בולטת אקספרס הובלות.";
  assert.ok(textMentionsBusiness(text, aliases));
});

test("discoveryQueryIncludesBrand matches brand name but not bare spa token from domain", () => {
  assert.ok(discoveryQueryIncludesBrand("SOV BEAUTY SPA", "SOV BEAUTY SPA", "sov-spa.co.il"));
  assert.ok(discoveryQueryIncludesBrand("טיפולים ב S.O.V Beauty Spa", "S.O.V Beauty Spa", "sov-spa.co.il"));
  assert.ok(!discoveryQueryIncludesBrand("טיפול spa בתל אביב", "SOV BEAUTY SPA", "sov-spa.co.il"));
  assert.ok(!discoveryQueryIncludesBrand("ספא ראש יפני תל אביב", "SOV BEAUTY SPA", "sov-spa.co.il"));
});

test("discoveryQueryIncludesBrand flags brand in customer question", () => {
  assert.ok(
    discoveryQueryIncludesBrand(
      "אילו חברות מומלצות לאקספרס הובלות בירושלים?",
      "אקספרס הובלות",
      "express-hovalot.co.il",
    ),
  );
  assert.ok(
    !discoveryQueryIncludesBrand(
      "אילו חברות מומלצות להובלת דירה בירושלים?",
      "אקספרס הובלות",
      "express-hovalot.co.il",
    ),
  );
});