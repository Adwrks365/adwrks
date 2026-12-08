import assert from "node:assert/strict";
import { test } from "node:test";
import { mayReleaseVisibilityCredits } from "./visibility-charge-policy";

test("timeout-like release reasons are never allowed", () => {
  assert.equal(mayReleaseVisibilityCredits("settlement_surplus"), true);
  assert.equal(mayReleaseVisibilityCredits("reconciliation_no_charge"), true);
  assert.equal(mayReleaseVisibilityCredits("reservation_void_before_provider_call"), true);
});