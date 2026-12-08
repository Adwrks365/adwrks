import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { reserveVisibilitySpend, visibilityCacheKey, storeVisibilityCache, consumeSharedVisitorCheck } from "./visibility-budget";

const envSnap = new Map();

afterEach(() => {
  for (const [key, val] of envSnap.entries()) {
    if (val === undefined) delete process.env[key];
    else process.env[key] = val;
  }
  envSnap.clear();
  delete (globalThis as { __adwrksVisibilityBudget?: unknown }).__adwrksVisibilityBudget;
});

function track(key: string) {
  if (!envSnap.has(key)) envSnap.set(key, process.env[key]);
}

test("parallel micro reservations respect cap", async () => {
  track("VISIBILITY_BUDGET_STORE");
  track("VISIBILITY_DAILY_BUDGET_MICROS");
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_DAILY_BUDGET_MICROS = "20";
  const results = await Promise.all([1, 2, 3].map((n) => reserveVisibilitySpend({ micros: 10, cacheKey: visibilityCacheKey({ n: String(n) }) })));
  assert.equal(results.filter((r) => r.ok).length, 2);
});

test("cache prevents second charge", async () => {
  track("VISIBILITY_BUDGET_STORE");
  track("VISIBILITY_DAILY_BUDGET_MICROS");
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_DAILY_BUDGET_MICROS = "10";
  const cacheKey = visibilityCacheKey({ q: "x" });
  assert.equal((await reserveVisibilitySpend({ micros: 10, cacheKey })).ok, true);
  await storeVisibilityCache(cacheKey, { hit: true });
  const second = await reserveVisibilitySpend({ micros: 10, cacheKey });
  assert.equal(second.ok && second.charged, false);
});

test("visitor cap", async () => {
  track("VISIBILITY_BUDGET_STORE");
  track("VISIBILITY_MAX_FULL_CHECKS_PER_DAY");
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_MAX_FULL_CHECKS_PER_DAY = "20";
  const user = "visitor_test_key_aaaaaaaa";
  assert.equal((await consumeSharedVisitorCheck({ userKey: user, userLimit: 2, fullLimit: 20 })).ok, true);
  assert.equal((await consumeSharedVisitorCheck({ userKey: user, userLimit: 2, fullLimit: 20 })).ok, true);
  assert.equal((await consumeSharedVisitorCheck({ userKey: user, userLimit: 2, fullLimit: 20 })).ok, false);
});
