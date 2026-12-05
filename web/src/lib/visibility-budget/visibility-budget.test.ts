import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  createMemoryVisibilityBudgetStore,
  resetMemoryVisibilityBudgetStore,
} from "./store-memory";
import { __resetVisibilityBudgetStoreCache, __setVisibilityBudgetStoreForTests } from "./store";
import { applyVisibilitySettlement, beginPaidVisibilityReport } from "./paid-report-gate";

const savedEnv: Record<string, string | undefined> = {};

function env(key: string, value: string | undefined) {
  if (!(key in savedEnv)) savedEnv[key] = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

afterEach(() => {
  resetMemoryVisibilityBudgetStore();
  __setVisibilityBudgetStoreForTests(null);
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

describe("memory visibility budget store", () => {
  it("rejects when global report cap exceeded", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const ok1 = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 0.05,
      maxReports: 2,
      maxSpendUsd: 100,
    });
    const ok2 = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 0.05,
      maxReports: 2,
      maxSpendUsd: 100,
    });
    const fail = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 0.05,
      maxReports: 2,
      maxSpendUsd: 100,
    });
    assert.equal(ok1.ok, true);
    assert.equal(ok2.ok, true);
    assert.equal(fail.ok, false);
    if (!fail.ok) assert.equal(fail.reason, "site_daily_limit");
  });

  it("rejects when spend cap would be exceeded", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const first = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 4.5,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(first.ok, true);
    const second = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 0.6,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(second.ok, false);
    if (!second.ok) assert.equal(second.reason, "budget_exhausted");
  });

  it("handles parallel acquires atomically", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        store.acquire({
          dayKey: day,
          reportDelta: 1,
          reserveUsd: 0.2,
          maxReports: 3,
          maxSpendUsd: 50,
        }),
      ),
    );
    const ok = results.filter((r) => r.ok).length;
    const blocked = results.filter((r) => !r.ok && r.reason === "site_daily_limit").length;
    assert.equal(ok, 3);
    assert.equal(blocked, 2);
  });

  it("records overrun without capping committed amount", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const acq = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 0.3,
      maxReports: 20,
      maxSpendUsd: 50,
    });
    assert.equal(acq.ok, true);
    if (!acq.ok) return;
    const fin = await store.finalize(acq.reservation.id, 0.45);
    assert.equal(fin.ok, true);
    assert.equal(fin.committedUsd, 0.45);
    assert.ok(Math.abs((fin.overrunUsd ?? 0) - 0.15) < 1e-6);
    const snap = await store.snapshot(day);
    assert.equal(snap?.spendCommittedUsd, 0.45);
  });

  it("finalize is idempotent including zero cost", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const acq = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 0.2,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(acq.ok, true);
    if (!acq.ok) return;
    const a = await store.finalize(acq.reservation.id, 0);
    const b = await store.finalize(acq.reservation.id, 0);
    assert.equal(a.ok, true);
    assert.equal(b.ok, true);
    assert.equal(b.noop, true);
    const snap = await store.snapshot(day);
    assert.equal(snap?.spendCommittedUsd, 0);
    assert.equal(snap?.spendReservedUsd, 0);
  });

  it("release is idempotent", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const acq = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 1,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(acq.ok, true);
    if (!acq.ok) return;
    await store.release(acq.reservation.id);
    const again = await store.release(acq.reservation.id);
    assert.equal(again.ok, true);
    assert.equal(again.noop, true);
  });
});

describe("paid report gate storage failure", () => {
  it("returns unavailable when budget config invalid on deploy", async () => {
    env("VISIBILITY_BUDGET_STORE", "memory");
    env("VERCEL_ENV", "production");
    env("VISIBILITY_BUDGET_SUPABASE_PROJECT_REF", "adwrks-vis");
    env("SEARCH_VISIBILITY_USAGE_SECRET", "gate-test");

    const gate = await beginPaidVisibilityReport({ route: "test" });
    assert.equal(gate.ok, false);
    if (gate.ok) return;
    assert.equal(gate.message, "unavailable");
  });
});

describe("applyVisibilitySettlement", () => {
  it("finalizes conservative reserve on unknown cost", async () => {
    env("VISIBILITY_BUDGET_STORE", "memory");
    env("NODE_ENV", "test");
    delete process.env.VERCEL_ENV;
    delete process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF;

    __resetVisibilityBudgetStoreCache();
    const store = createMemoryVisibilityBudgetStore();
    __setVisibilityBudgetStoreForTests(store);
    const day = new Date().toISOString().slice(0, 10);
    const acq = await store.acquire({
      dayKey: day,
      reportDelta: 0,
      reserveUsd: 0.42,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(acq.ok, true);
    if (!acq.ok) return;

    await applyVisibilitySettlement({
      reservation: acq.reservation,
      plan: { action: "finalize", committedUsd: 0.42, conservative: true },
      route: "test",
    });
    const snap = await store.snapshot(day);
    assert.equal(snap?.spendCommittedUsd, 0.42);
    assert.equal(snap?.spendReservedUsd, 0);
  });
});