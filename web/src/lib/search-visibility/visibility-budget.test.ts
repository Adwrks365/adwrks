import assert from "node:assert/strict";
import { afterEach, describe, it, test } from "node:test";
import {
  assertFullCheckAffordable,
  consumeSharedVisitorCheck,
  releaseVisibilitySpend,
  reserveVisibilitySpend,
  visibilityCacheKey,
} from "./visibility-budget";

const saved = process.env.VISIBILITY_BUDGET_STORE;
const savedCap = process.env.VISIBILITY_DAILY_CREDIT_CAP;
const savedQa = process.env.VISIBILITY_QA_DAILY_CREDIT_CAP;
const savedUser = process.env.SEARCH_VISIBILITY_DAILY_LIMIT;
const savedFull = process.env.VISIBILITY_MAX_FULL_CHECKS_PER_DAY;
const savedLane = process.env.VISIBILITY_USAGE_LANE;

afterEach(() => {
  for (const [key, val] of [
    ["VISIBILITY_BUDGET_STORE", saved],
    ["VISIBILITY_DAILY_CREDIT_CAP", savedCap],
    ["VISIBILITY_QA_DAILY_CREDIT_CAP", savedQa],
    ["SEARCH_VISIBILITY_DAILY_LIMIT", savedUser],
    ["VISIBILITY_MAX_FULL_CHECKS_PER_DAY", savedFull],
    ["VISIBILITY_USAGE_LANE", savedLane],
  ] as const) {
    if (val === undefined) delete process.env[key];
    else process.env[key] = val;
  }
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

test("released credits can be reserved again when release reason is allowed", async () => {
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  process.env.VISIBILITY_DAILY_CREDIT_CAP = "10";
  const first = await reserveVisibilitySpend({ credits: 10, cacheKey: visibilityCacheKey({ n: "release" }) });
  assert.equal(first.ok, true);
  await releaseVisibilitySpend(10, "reconciliation_no_charge");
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
  if (second.ok) {
    assert.deepEqual(second.cached, { reused: true });
    assert.equal(second.charged, false);
  }
});

describe("shared visitor and full-check caps (memory)", () => {
  it("enforces per-user and global full-check limits in parallel", async () => {
    process.env.VISIBILITY_BUDGET_STORE = "memory";
    process.env.SEARCH_VISIBILITY_DAILY_LIMIT = "2";
    process.env.VISIBILITY_MAX_FULL_CHECKS_PER_DAY = "20";
    const user = "visitor_test_key_aaaaaaaa";
    const r1 = await consumeSharedVisitorCheck({ userKey: user, userLimit: 2, fullLimit: 20 });
    const r2 = await consumeSharedVisitorCheck({ userKey: user, userLimit: 2, fullLimit: 20 });
    const r3 = await consumeSharedVisitorCheck({ userKey: user, userLimit: 2, fullLimit: 20 });
    assert.equal(r1.ok, true);
    assert.equal(r2.ok, true);
    assert.equal(r3.ok, false);
    if (!r3.ok) assert.equal(r3.reason, "user_daily_cap");
  });

  it("blocks full check when estimate exceeds remaining credits", async () => {
    process.env.VISIBILITY_BUDGET_STORE = "memory";
    process.env.VISIBILITY_DAILY_CREDIT_CAP = "100";
    await reserveVisibilitySpend({ credits: 90, cacheKey: visibilityCacheKey({ spent: "1" }) });
    const afford = await assertFullCheckAffordable(20);
    assert.equal(afford.ok, false);
    if (!afford.ok) assert.equal(afford.reason, "credit_cap");
  });

  it("enforces global full-check cap across different visitors", async () => {
    process.env.VISIBILITY_BUDGET_STORE = "memory";
    process.env.VISIBILITY_MAX_FULL_CHECKS_PER_DAY = "3";
    for (let i = 0; i < 3; i++) {
      const r = await consumeSharedVisitorCheck({
        userKey: `visitor_global_${i}_xxxxxxxx`,
        userLimit: 10,
        fullLimit: 3,
      });
      assert.equal(r.ok, true);
    }
    const blocked = await consumeSharedVisitorCheck({
      userKey: "visitor_global_new_xxxxxxxxx",
      userLimit: 10,
      fullLimit: 3,
    });
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.equal(blocked.reason, "full_check_cap");
  });

  it("isolates QA lane credit cap from prod", async () => {
    process.env.VISIBILITY_BUDGET_STORE = "memory";
    process.env.VISIBILITY_DAILY_CREDIT_CAP = "2000";
    process.env.VISIBILITY_QA_DAILY_CREDIT_CAP = "500";
    process.env.VISIBILITY_USAGE_LANE = "qa";
    const results = await Promise.all(
      Array.from({ length: 6 }, (_, i) =>
        reserveVisibilitySpend({ credits: 100, cacheKey: visibilityCacheKey({ qa: String(i) }) }),
      ),
    );
    const accepted = results.filter((r) => r.ok).length;
    assert.equal(accepted, 5);
  });
});