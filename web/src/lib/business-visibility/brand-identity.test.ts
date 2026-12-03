import assert from "node:assert/strict";
import test from "node:test";
import { domainTokensForDiscoveryFilter, normalizeBrandComparable } from "./brand-identity";

test("normalizeBrandComparable strips S.O.V punctuation", () => {
  assert.equal(normalizeBrandComparable("S.O.V Beauty Spa"), "SOV Beauty Spa");
});

test("spa token from sov-spa.co.il is not a discovery leak by itself", () => {
  const tokens = domainTokensForDiscoveryFilter("sov-spa.co.il", "SOV BEAUTY SPA");
  assert.ok(!tokens.includes("spa") || tokens.includes("sov"));
  assert.ok(tokens.includes("sov"));
});