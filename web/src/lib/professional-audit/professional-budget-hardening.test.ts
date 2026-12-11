import assert from "node:assert/strict";
import { test } from "node:test";
import {
  GOOGLE_VISIBILITY_FIRST_RUN_MAX_DEPTH,
  professionalGoogleVisibilityFirstRunGuardEnabled,
  violationsForGoogleVisibilityActivation,
} from "./google-visibility-activation-guard";
import { normalizeGoogleVisibilitySettings } from "./google-visibility-config";
import { professionalAuditModulePaidEnabled } from "./module-paid-activation";
import { professionalGoogleVisibilitySerpCacheKey } from "./professional-google-visibility-cache";
import { assertPaidProviderInvocationAllowed } from "./paid-provider-guard";
import {
  providerBalanceSupportsEstimatedSpend,
  storeVisibilityCache,
  visibilityCacheKey,
} from "@/lib/search-visibility/visibility-budget";

test("per-module paid requires global and module env", () => {
  const prev = { ...process.env };
  try {
    delete process.env.PROFESSIONAL_AUDIT_ALLOW_PAID;
    delete process.env.PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID;
    assert.equal(professionalAuditModulePaidEnabled("google_visibility"), false);

    process.env.PROFESSIONAL_AUDIT_ALLOW_PAID = "1";
    assert.equal(professionalAuditModulePaidEnabled("google_visibility"), false);

    process.env.PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID = "1";
    assert.equal(professionalAuditModulePaidEnabled("google_visibility"), true);
  } finally {
    for (const key of Object.keys(prev)) {
      if (prev[key] === undefined) delete process.env[key];
      else process.env[key] = prev[key];
    }
  }
});

test("first run guard limits phrases depth and market", () => {
  const prev = process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD;
  process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD = "1";
  try {
    assert.equal(professionalGoogleVisibilityFirstRunGuardEnabled(), true);
    const settings = normalizeGoogleVisibilitySettings({
      approvedKeywords: ["א", "ב"],
      depth: 100,
      devices: ["mobile", "desktop"],
      market: { countryCode: "IL", language: "en" },
    });
    const v = violationsForGoogleVisibilityActivation(settings);
    assert.ok(v.includes("first_run_guard_phrases"));
    assert.ok(v.includes("first_run_guard_depth"));
    assert.ok(v.includes("first_run_guard_devices"));
    assert.ok(v.includes("first_run_guard_market"));

    const ok = normalizeGoogleVisibilitySettings({
      approvedKeywords: ["א"],
      depth: GOOGLE_VISIBILITY_FIRST_RUN_MAX_DEPTH,
      devices: ["mobile"],
      market: { countryCode: "IL", language: "he" },
    });
    assert.equal(violationsForGoogleVisibilityActivation(ok).length, 0);
  } finally {
    if (prev === undefined) delete process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD;
    else process.env.PROFESSIONAL_AUDIT_GOOGLE_VISIBILITY_FIRST_RUN_GUARD = prev;
  }
});

test("provider balance must cover estimate plus reserve", () => {
  assert.equal(providerBalanceSupportsEstimatedSpend(6, 0.0055), true);
  assert.equal(providerBalanceSupportsEstimatedSpend(1.5, 0.5), false);
});

test("professional serp cache keys isolated from public", () => {
  const prof = professionalGoogleVisibilitySerpCacheKey({
    phrase: "test",
    locationCode: 2376,
    language: "he",
    device: "mobile",
    depth: 20,
    loadAsyncAiOverview: true,
    resolvePoisonedResults: false,
    dataLane: "prod",
  });
  const pub = visibilityCacheKey({
    provider: "dataforseo",
    kind: "organic_live_advanced",
    q: "test",
    loc: "2376",
    lang: "he",
    device: "mobile",
  });
  assert.notEqual(prof, pub);
});

test("paid gate blocks when module env off", async () => {
  const prev = { ...process.env };
  try {
    process.env.PROFESSIONAL_AUDIT_ALLOW_PAID = "1";
    process.env.PROFESSIONAL_AUDIT_BUDGET_STORE = "supabase";
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";
    delete process.env.PROFESSIONAL_AUDIT_MODULE_GOOGLE_VISIBILITY_PAID;
    const gate = await assertPaidProviderInvocationAllowed({
      checkId: "00000000-0000-0000-0000-000000000001",
      estimatedUsd: 0.01,
      moduleId: "google_visibility",
      skipProviderBalanceCheck: true,
    });
    assert.equal(gate.ok, false);
    if (!gate.ok) assert.equal(gate.reason, "module_not_enabled");
  } finally {
    for (const key of Object.keys(prev)) {
      if (prev[key] === undefined) delete process.env[key];
      else process.env[key] = prev[key];
    }
  }
});

test("visibility memory cache retains payload for slot read", async () => {
  const prevStore = process.env.VISIBILITY_BUDGET_STORE;
  process.env.VISIBILITY_BUDGET_STORE = "memory";
  const { fullCheckBudgetContext } = await import("@/lib/search-visibility/visibility-check-context");
  const { acquireVisibilityApiCallSlot, reserveVisibilitySpend } = await import(
    "@/lib/search-visibility/visibility-budget"
  );
  const runId = "00000000-0000-0000-0000-00000000cace";
  try {
    const key = visibilityCacheKey({ t: "prof_cache_test" });
    await fullCheckBudgetContext.run(
      { runId, reservedMicros: 50_000, confirmedMicros: 0, uncertainMicros: 0 },
      async () => {
        const reserved = await reserveVisibilitySpend({ micros: 10_000, cacheKey: key });
        assert.equal(reserved.ok, true);
        await storeVisibilityCache(key, { hit: true });
        const slot = await acquireVisibilityApiCallSlot(key);
        assert.equal(slot.ok, true);
        if (slot.ok) {
          assert.equal(slot.fromCache, true);
          assert.deepEqual(slot.cached, { hit: true });
        }
      },
    );
  } finally {
    if (prevStore === undefined) delete process.env.VISIBILITY_BUDGET_STORE;
    else process.env.VISIBILITY_BUDGET_STORE = prevStore;
  }
});