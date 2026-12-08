import assert from "node:assert/strict";
import { test } from "node:test";
import {
  estimateDataForSeoFreeVisibilityCheckMaxMicros,
  estimateDataForSeoFreeVisibilityCheckMicros,
  estimateDataForSeoLiveOrganicTaskUsd,
} from "./dataforseo-pricing";

test("live organic depth 20 with async matches official page model", () => {
  const usd = estimateDataForSeoLiveOrganicTaskUsd({ depth: 20, loadAsyncAiOverview: true, resolvePoisonedResults: false });
  assert.equal(usd, 0.0055);
});

test("free visibility check estimate stays within daily $1 at typical volume", () => {
  const micros = estimateDataForSeoFreeVisibilityCheckMicros();
  assert.ok(micros >= 14_000);
  assert.ok(micros <= 35_000);
});

test("max reserve covers poisoned correction scenario (~$0.031 DFS)", () => {
  const typical = estimateDataForSeoFreeVisibilityCheckMicros();
  const max = estimateDataForSeoFreeVisibilityCheckMaxMicros();
  assert.ok(max >= typical);
  assert.ok(max >= 30_000);
  assert.ok(max <= 35_000);
});