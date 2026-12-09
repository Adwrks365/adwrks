import assert from "node:assert/strict";
import test from "node:test";
import * as memory from "./public-scan-memory";

test("memory quota: cache hit does not double-charge on second begin", () => {
  const day = "2026-02-02";
  const visitor = "visitor_test_key_abcdefghij";
  const tool = "tracking_tags" as const;
  const key = "cache_key_" + "c".repeat(32);
  const lim = { visitor: 5, tool: 50, combined: 100, cacheTtl: 3600, errorTtl: 60, inflightTtl: 90 };

  const first = memory.beginScan(day, visitor, tool, key, "id-1", lim);
  assert.equal(first.ok, true);
  if (!first.ok || first.fromCache) throw new Error("expected charge");
  memory.finishScan(key, "id-1", { ok: true }, "ok", lim);

  const hit = memory.beginScan(day, visitor, tool, key, "id-2", lim);
  assert.equal(hit.ok, true);
  if (!hit.ok) throw new Error("miss");
  assert.equal(hit.fromCache, true);
});