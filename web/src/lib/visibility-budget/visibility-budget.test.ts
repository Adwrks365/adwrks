import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  createMemoryVisibilityBudgetStore,
  resetMemoryVisibilityBudgetStore,
} from "./store-memory";
import { __setVisibilityBudgetStoreForTests } from "./store";
import { beginPaidVisibilityReport, settlePaidVisibilityReport } from "./paid-report-gate";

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
    __setVisibilityBudgetStoreForTests(store);
    env("VISIBILITY_BUDGET_STORE", "memory");
    env("VISIBILITY_GLOBAL_DAILY_REPORTS", "2");
    env("VISIBILITY_DAILY_SPEND_CAP_USD", "100");
    env("SEARCH_VISIBILITY_USAGE_SECRET", "test-secret");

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

  it("releases reservation without committing spend", async () => {
    const store = createMemoryVisibilityBudgetStore();
    const day = new Date().toISOString().slice(0, 10);
    const acq = await store.acquire({
      dayKey: day,
      reportDelta: 1,
      reserveUsd: 2,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(acq.ok, true);
    if (!acq.ok) return;
    await store.release(acq.reservation.id);
    const snap = await store.snapshot(day);
    assert.equal(snap?.reportCount, 1);
    assert.equal(snap?.spendReservedUsd, 0);
    assert.equal(snap?.spendCommittedUsd, 0);
    const again = await store.acquire({
      dayKey: day,
      reportDelta: 0,
      reserveUsd: 4,
      maxReports: 20,
      maxSpendUsd: 5,
    });
    assert.equal(again.ok, true);
  });
});

describe("paid report gate storage failure", () => {
  it("returns unavailable when supabase store cannot run", async () => {
    env("VISIBILITY_BUDGET_STORE", "supabase");
    env("SUPABASE_URL", "");
    env("SUPABASE_SECRET_KEY", "");
    env("SEARCH_VISIBILITY_USAGE_SECRET", "gate-test");

    const failingStore = {
      acquire: async () => ({ ok: false as const, reason: "store_unavailable" as const }),
      finalize: async () => ({ ok: false }),
      release: async () => ({ ok: true }),
      snapshot: async () => null,
    };
    __setVisibilityBudgetStoreForTests(failingStore);

    const gate = await beginPaidVisibilityReport({ route: "test" });
    assert.equal(gate.ok, false);
    if (gate.ok) return;
    assert.equal(gate.message, "unavailable");
    assert.equal(gate.reason, "budget_store_unavailable");
  });
});

describe("settlePaidVisibilityReport", () => {
  it("finalizes committed usd on success", async () => {
    const store = createMemoryVisibilityBudgetStore();
    __setVisibilityBudgetStoreForTests(store);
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
    await settlePaidVisibilityReport({
      reservation: acq.reservation,
      committedUsd: 0.4,
      route: "test",
      success: true,
    });
    const snap = await store.snapshot(day);
    assert.ok(snap);
    assert.equal(snap!.spendCommittedUsd, 0.4);
    assert.equal(snap!.spendReservedUsd, 0);
  });
});