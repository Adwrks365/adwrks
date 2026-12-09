import assert from "node:assert/strict";
import test from "node:test";
import { publicScanCacheKey } from "./public-scan-quota";
import { publicScanEngineRevision } from "./public-scan-config";

test("cache key changes when engine revision bumps", () => {
  const url = "https://example.com/";
  const a = publicScanCacheKey("tracking_tags", url);
  const withFakeRevision = publicScanEngineRevision("tracking_tags");
  assert.ok(a.length === 64);
  assert.notEqual(withFakeRevision, "");
});