import assert from "node:assert/strict";
import { test } from "node:test";
import { assertDiscoveryPhrasesValid } from "./discovery-phrase-validation";

test("rejects discovery phrases that include the business name", () => {
  const r = assertDiscoveryPhrasesValid(["עיסוי ב S.O.V Beauty Spa"], "S.O.V Beauty Spa", "sov-spa.co.il", "he");
  assert.equal(r.ok, false);
});

test("allows customer-style phrases", () => {
  const r = assertDiscoveryPhrasesValid(["עיסוי ראש יפני ברמת גן"], "S.O.V Beauty Spa", "sov-spa.co.il", "he");
  assert.equal(r.ok, true);
});