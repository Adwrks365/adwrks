import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { reserveVisibilitySpend, visibilityCacheKey } from "./visibility-budget";

const saved = process.env.VISIBILITY_BUDGET_STORE;
const savedCap = process.env.VISIBILITY_DAILY_CREDIT_CAP;

afterEach(() => {
  if (saved === undefined) delete process.env.VISIBILITY_BUDGET_STORE;
  else process.env.VISIBILITY_BUDGET_STORE = saved;
  if (savedCap === undefined) delete process.env.VISIBILITY_DAILY_CREDIT_CAP;
  else process.env.VISIBILITY_DAILY_CREDIT_CAP = savedCap;
  const g = globalThis as typeof globalThis & { __adwrksVisibilityBudget?: unknown };
  delete g.__adwrksVisibilityBudget;
});

test("parallel reservations cannot pass the daily credit cap", async () => {
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_DAILY_CREDIT_CAP = "20";
  const results = await Promise.all(
    [1, 2, 3, 4, 5].map((n) =>
      reserveVisibilitySpend({ credits: 10, cacheKey: visibilityCacheKey({ n: String(n) }) }),
    ),
  );
  const accepted = results.filter((row) => row.ok);
  const rejected = results.filter((row) => !row.ok);
  assert.equal(accepted.length, 2);
  assert.equal(rejected.length, 3);
  assert.ok(rejected.every((row) => !row.ok && row.reason === "credit_cap"));
});

test("released credits can be reserved again under the same cap", async () => {
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_DAILY_CREDIT_CAP = "10";
  const { releaseVisibilitySpend } = await import("./visibility-budget");
  const first = await reserveVisibilitySpend({ credits: 10, cacheKey: visibilityCacheKey({ n: "release" }) });
  assert.equal(first.ok, true);
  await releaseVisibilitySpend(10);
  const second = await reserveVisibilitySpend({ credits: 10, cacheKey: visibilityCacheKey({ n: "after-release" }) });
  assert.equal(second.ok, true);
});

test("a repeated search is served from cache and does not spend again", async () => {
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_DAILY_CREDIT_CAP = "10";
  const cacheKey = visibilityCacheKey({ query: "same" });
  const first = await reserveVisibilitySpend({ credits: 10, cacheKey });
  assert.equal(first.ok, true);
  const { storeVisibilityCache } = await import("./visibility-budget");
  await storeVisibilityCache(cacheKey, { reused: true });
  const second = await reserveVisibilitySpend({ credits: 10, cacheKey });
  assert.equal(second.ok, true);
  if (second.ok) assert.deepEqual(second.cached, { reused: true });
});
