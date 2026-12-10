import assert from "node:assert/strict";
import test from "node:test";
import { appendModuleResult, repairRunState } from "./run-advance";
import type { ProfessionalRunState } from "./run-state";
import { initialRunState } from "./run-state";

test("repair clears stale lock", () => {
  const input = {
    websiteUrl: "https://example.co.il",
    market: { countryCode: "IL", language: "he" as const },
    moduleIds: ["technical_seo" as const],
  };
  const state = initialRunState(input, "k1");
  state.progress.running = "technical_seo";
  state.progress.advanceLockUntil = new Date(Date.now() - 5000).toISOString();
  const { state: fixed, recovered } = repairRunState(state);
  assert.equal(fixed.progress.running, null);
  assert.equal(recovered, true);
});

test("appendModuleResult is idempotent per moduleId", () => {
  const input = {
    websiteUrl: "https://example.co.il",
    market: { countryCode: "IL", language: "he" as const },
    moduleIds: ["technical_seo" as const],
  };
  const state = initialRunState(input, "k2");
  const result = {
    moduleId: "technical_seo" as const,
    status: "completed" as const,
    provider: "ADWRKS",
    dataSourceLabel: "live",
    checkedAt: new Date().toISOString(),
    summary: "ok",
    limitations: [],
    payload: {},
  };
  const s1 = appendModuleResult(state, "technical_seo", result);
  const s2 = appendModuleResult(s1, "technical_seo", result);
  assert.equal(s2.modules.length, 1);
  assert.equal(s2.progress.completed.filter((x) => x === "technical_seo").length, 1);
});