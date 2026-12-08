import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { usdToMicros } from "./money-micros";
import {
  visibilityDailyBudgetMicros,
  visibilityPaidBudgetCapsConfigured,
} from "./visibility-budget-config";

const saved = new Map<string, string | undefined>();

afterEach(() => {
  for (const [k, v] of saved.entries()) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  saved.clear();
});

function track(key: string) {
  if (!saved.has(key)) saved.set(key, process.env[key]);
}

test("VISIBILITY_QA_DAILY_BUDGET_USD=1 means one dollar", () => {
  track("VISIBILITY_USAGE_LANE");
  track("VISIBILITY_QA_DAILY_BUDGET_USD");
  track("VISIBILITY_QA_DAILY_BUDGET_MICROS");
  process.env.VISIBILITY_USAGE_LANE = "qa";
  delete process.env.VISIBILITY_QA_DAILY_BUDGET_MICROS;
  process.env.VISIBILITY_QA_DAILY_BUDGET_USD = "1";
  assert.equal(visibilityDailyBudgetMicros("qa"), usdToMicros(1));
});

test("invalid explicit USD marks caps not configured", () => {
  track("VISIBILITY_OPENAI_DAILY_BUDGET_USD");
  track("VISIBILITY_OPENAI_DAILY_BUDGET_MICROS");
  delete process.env.VISIBILITY_OPENAI_DAILY_BUDGET_MICROS;
  process.env.VISIBILITY_OPENAI_DAILY_BUDGET_USD = "not-a-number";
  assert.equal(visibilityPaidBudgetCapsConfigured(), false);
});