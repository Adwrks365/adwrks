import assert from "node:assert/strict";
import test from "node:test";
import { buildWaMeUrl, normalizePhoneForWaMe } from "./phone-wa-me";

test("normalize israeli mobile to 972", () => {
  assert.equal(normalizePhoneForWaMe("052-123-4567"), "972521234567");
  assert.equal(normalizePhoneForWaMe("+972 52 123 4567"), "972521234567");
});

test("wa.me url encodes hebrew message", () => {
  const url = buildWaMeUrl("972521234567", "שלום דוח");
  assert.match(url, /^https:\/\/wa\.me\/972521234567\?text=/);
  assert.ok(url.includes(encodeURIComponent("שלום")));
});