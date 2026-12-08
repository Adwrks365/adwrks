import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  openAiSettlementMicros,
  reserveOpenAiVisibilityCall,
  settleOpenAiVisibilityCall,
} from "./visibility-openai-spend";

const saved = new Map<string, string | undefined>();

afterEach(() => {
  for (const [k, v] of saved.entries()) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  saved.clear();
  delete (globalThis as { __adwrksVisibilityBudget?: unknown }).__adwrksVisibilityBudget;
});

function track(key: string) {
  if (!saved.has(key)) saved.set(key, process.env[key]);
}

test("openAiSettlementMicros: uncertain bills full reserve; http failure releases", () => {
  const u = openAiSettlementMicros({ reservedMicros: 10_000, actualMicros: 0, uncertain: true });
  assert.equal(u.disposition, "uncertain");
  assert.equal(u.billMicros, 10_000);
  const n = openAiSettlementMicros({ reservedMicros: 10_000, actualMicros: 0, uncertain: false });
  assert.equal(n.disposition, "not_charged");
  assert.equal(n.billMicros, 0);
});

test("openai reserve blocks when provider daily cap exceeded (memory)", async () => {
  track("VISIBILITY_BUDGET_STORE");
  track("VISIBILITY_OPENAI_DAILY_BUDGET_MICROS");
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_OPENAI_DAILY_BUDGET_MICROS = "5000";
  const first = await reserveOpenAiVisibilityCall({ estimatedMicros: 4000, cacheKey: "openai_test_1" });
  assert.equal(first.ok, true);
  const second = await reserveOpenAiVisibilityCall({ estimatedMicros: 4000, cacheKey: "openai_test_2" });
  assert.equal(second.ok, false);
  await settleOpenAiVisibilityCall({
    reservedMicros: 4000,
    actualMicros: 4000,
    uncertain: false,
    cacheKey: "openai_test_1",
  });
});