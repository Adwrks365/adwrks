import assert from "node:assert/strict";
import { test } from "node:test";
import {
  INVALID_VISIBILITY_BUDGET_MICROS,
  isValidVisibilityBudgetMicros,
  parseMicrosEnvValue,
  parseUsdEnvToMicros,
  resolveVisibilityBudgetMicros,
  usdToMicros,
} from "./money-micros";

test("parseUsdEnvToMicros treats integers as dollars", () => {
  assert.equal(parseUsdEnvToMicros("1", 0), usdToMicros(1));
  assert.equal(parseUsdEnvToMicros("2", 0), usdToMicros(2));
  assert.equal(parseUsdEnvToMicros("0", 0), 0);
});

test("parseUsdEnvToMicros treats decimals as dollars", () => {
  assert.equal(parseUsdEnvToMicros("1.0", 0), usdToMicros(1));
  assert.equal(parseUsdEnvToMicros("0.05", 0), usdToMicros(0.05));
});

test("parseUsdEnvToMicros missing uses fallback", () => {
  assert.equal(parseUsdEnvToMicros(undefined, 5000), 5000);
  assert.equal(parseUsdEnvToMicros("  ", 5000), 5000);
});

test("parseUsdEnvToMicros invalid is sentinel", () => {
  assert.equal(parseUsdEnvToMicros("-1", 5000), INVALID_VISIBILITY_BUDGET_MICROS);
  assert.equal(parseUsdEnvToMicros("abc", 5000), INVALID_VISIBILITY_BUDGET_MICROS);
  assert.equal(parseUsdEnvToMicros("1e309", 5000), INVALID_VISIBILITY_BUDGET_MICROS);
});

test("parseMicrosEnvValue for explicit micros env", () => {
  assert.equal(parseMicrosEnvValue("1000000"), 1_000_000);
  assert.equal(parseMicrosEnvValue(undefined), null);
  assert.equal(parseMicrosEnvValue("1.5"), null);
  assert.equal(parseMicrosEnvValue("-3"), null);
});

test("resolveVisibilityBudgetMicros prefers _MICROS over _USD", () => {
  assert.equal(resolveVisibilityBudgetMicros("250000", "1", 0), 250_000);
  assert.equal(resolveVisibilityBudgetMicros(undefined, "1", 0), usdToMicros(1));
});

test("isValidVisibilityBudgetMicros", () => {
  assert.equal(isValidVisibilityBudgetMicros(usdToMicros(1)), true);
  assert.equal(isValidVisibilityBudgetMicros(0), true);
  assert.equal(isValidVisibilityBudgetMicros(INVALID_VISIBILITY_BUDGET_MICROS), false);
});