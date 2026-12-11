import { createHash } from "node:crypto";
import type { VisibilityReleaseReason } from "./visibility-charge-policy";
import { mayReleaseVisibilitySpend } from "./visibility-charge-policy";
import {
  VISIBILITY_CACHE_TTL_HOURS,
  visibilityDailyBudgetMicros,
  visibilityMaxFullChecksPerDay,
  visibilityProviderBalanceReserveMicros,
  visibilityProviderLowBalanceAlertMicros,
  visibilitySharedProviderPendingCapMicros,
  visibilityToolDailyBudgetMicros,
  visibilityToolId,
  visibilityUsageLane,
  type VisibilityUsageLane,
} from "./visibility-budget-config";
import {
  addConfirmedApiSpend,
  addUncertainApiSpend,
  fullCheckBudgetContext,
} from "./visibility-check-context";
import {
  sharedVisitorQuotaEnabled,
  visibilityBudgetActive,
  visibilityBudgetRequired,
  visibilityBudgetStore,
} from "./visibility-budget-store";

export {
  sharedVisitorQuotaEnabled,
  visibilityBudgetActive,
  visibilityBudgetRequired,
  visibilityBudgetStore,
} from "./visibility-budget-store";
export {
  visibilityDailyBudgetMicros,
  visibilityMaxFullChecksPerDay,
  visibilityProviderBalanceReserveMicros,
  visibilityProviderLowBalanceAlertMicros,
  visibilityUsageLane,
} from "./visibility-budget-config";

const CACHE_TTL_MS = VISIBILITY_CACHE_TTL_HOURS * 60 * 60 * 1000;
const INFLIGHT_TTL_MS = 5 * 60 * 1000;

export type VisibilityBudgetGate =
  | { ok: true; cached: unknown | null; microsUsed: number | null; charged: boolean }
  | {
      ok: false;
      reason:
        | "budget_cap"
        | "shared_quota_not_configured"
        | "shared_quota_unavailable"
        | "invalid_budget"
        | "in_flight"
        | "full_check_not_reserved";
    };

export type VisitorCheckGate =
  | { ok: true; userChecks: number; fullChecks: number }
  | {
      ok: false;
      reason: "user_daily_cap" | "full_check_cap" | "invalid_budget" | "shared_quota_unavailable";
    };

export type AffordGate =
  | { ok: true; microsUsed: number; cap: number }
  | { ok: false; reason: "budget_cap" | "invalid_budget" | "shared_quota_unavailable"; microsUsed?: number; cap?: number };

export type ApiCallSlot =
  | { ok: true; cached: unknown | null; fromCache: boolean }
  | { ok: false; reason: "budget_cap" | "in_flight" | "shared_quota_unavailable" | "invalid_budget" | "full_check_not_reserved" };

type LaneLedger = { microsUsed: number; fullChecks: number; providerPendingMicros: number; toolMicrosUsed: number };
type MemoryCache = { at: number; payload: unknown };
type SettledRun = { settled: boolean; reservedMicros: number };

function memoryState(): {
  day: string;
  lane: VisibilityUsageLane;
  ledger: LaneLedger;
  userChecks: Map<string, number>;
  cache: Map<string, MemoryCache>;
  inflight: Map<string, number>;
  fullCheckRuns: Map<string, SettledRun>;
  apiCharges: Set<string>;
  providerDaily: Map<string, number>;
  chain: Promise<void>;
} {
  const g = globalThis as typeof globalThis & {
    __adwrksVisibilityBudget?: ReturnType<typeof memoryState>;
  };
  if (!g.__adwrksVisibilityBudget) {
    g.__adwrksVisibilityBudget = {
      day: "",
      lane: "prod",
      ledger: { microsUsed: 0, fullChecks: 0, providerPendingMicros: 0, toolMicrosUsed: 0 },
      userChecks: new Map(),
      cache: new Map(),
      inflight: new Map(),
      fullCheckRuns: new Map(),
      apiCharges: new Set(),
      providerDaily: new Map(),
      chain: Promise.resolve(),
    };
  }
  return g.__adwrksVisibilityBudget;
}

function syncMemoryDay(lane: VisibilityUsageLane): void {
  const state = memoryState();
  const today = dayKey();
  if (state.day !== today || state.lane !== lane) {
    state.day = today;
    state.lane = lane;
    state.ledger = { microsUsed: 0, fullChecks: 0, providerPendingMicros: 0, toolMicrosUsed: 0 };
    state.userChecks = new Map();
    state.inflight = new Map();
    state.fullCheckRuns = new Map();
    state.apiCharges = new Set();
    state.providerDaily = new Map();
  }
}

export function dayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function visibilityCacheKey(parts: Record<string, string>): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

async function withMemoryLock<T>(fn: () => Promise<T> | T): Promise<T> {
  const state = memoryState();
  const run = state.chain.then(fn, fn);
  state.chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function laneCapMicros(lane: VisibilityUsageLane): number {
  return visibilityDailyBudgetMicros(lane);
}

function pruneInflightMemory(): void {
  const now = Date.now();
  for (const [key, expiresAt] of memoryState().inflight.entries()) {
    if (expiresAt <= now) memoryState().inflight.delete(key);
  }
}

function assertFullCheckReserved(): boolean {
  return fullCheckBudgetContext.getStore() != null;
}

async function consumeVisitorMemory(userKey: string, userLimit: number, fullLimit: number): Promise<VisitorCheckGate> {
  return withMemoryLock(() => {
    const lane = visibilityUsageLane();
    syncMemoryDay(lane);
    const state = memoryState();
    const userCount = state.userChecks.get(userKey) ?? 0;
    if (userCount >= userLimit) return { ok: false, reason: "user_daily_cap" };
    if (state.ledger.fullChecks >= fullLimit) return { ok: false, reason: "full_check_cap" };
    state.userChecks.set(userKey, userCount + 1);
    state.ledger.fullChecks += 1;
    return { ok: true, userChecks: userCount + 1, fullChecks: state.ledger.fullChecks };
  });
}

async function assertAffordableMemory(estimated: number, lane: VisibilityUsageLane): Promise<AffordGate> {
  return withMemoryLock(() => {
    syncMemoryDay(lane);
    const cap = laneCapMicros(lane);
    const used = memoryState().ledger.microsUsed;
    if (used + estimated > cap) {
      return { ok: false, reason: "budget_cap", microsUsed: used, cap };
    }
    return { ok: true, microsUsed: used, cap };
  });
}

async function reserveMemory(micros: number, cacheKey: string, lane: VisibilityUsageLane): Promise<VisibilityBudgetGate> {
  return withMemoryLock(() => {
    syncMemoryDay(lane);
    const state = memoryState();
    pruneInflightMemory();
    const hit = state.cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return { ok: true, cached: hit.payload, microsUsed: null, charged: false };
    }
    const cap = laneCapMicros(lane);
    if (state.ledger.microsUsed + micros > cap) return { ok: false, reason: "budget_cap" };
    state.ledger.microsUsed += micros;
    return { ok: true, cached: null, microsUsed: state.ledger.microsUsed, charged: true };
  });
}

async function reserveFullCheckMemory(runId: string, reserveMicros: number, lane: VisibilityUsageLane): Promise<AffordGate> {
  return withMemoryLock(() => {
    syncMemoryDay(lane);
    const state = memoryState();
    if (state.fullCheckRuns.has(runId)) {
      return { ok: true, microsUsed: state.ledger.microsUsed, cap: laneCapMicros(lane) };
    }
    const cap = laneCapMicros(lane);
    const toolCap = visibilityToolDailyBudgetMicros(lane);
    const pendingCap = visibilitySharedProviderPendingCapMicros();
    if (state.ledger.toolMicrosUsed + reserveMicros > toolCap) {
      return { ok: false, reason: "budget_cap", microsUsed: state.ledger.microsUsed, cap };
    }
    if (state.ledger.microsUsed + reserveMicros > cap) {
      return { ok: false, reason: "budget_cap", microsUsed: state.ledger.microsUsed, cap };
    }
    if (state.ledger.providerPendingMicros + reserveMicros > pendingCap) {
      return { ok: false, reason: "budget_cap", microsUsed: state.ledger.microsUsed, cap };
    }
    state.ledger.microsUsed += reserveMicros;
    state.ledger.toolMicrosUsed += reserveMicros;
    state.ledger.providerPendingMicros += reserveMicros;
    state.fullCheckRuns.set(runId, { settled: false, reservedMicros: reserveMicros });
    return { ok: true, microsUsed: state.ledger.microsUsed, cap };
  });
}

async function acquireApiSlotMemory(cacheKey: string): Promise<ApiCallSlot> {
  return withMemoryLock(() => {
    if (!assertFullCheckReserved()) return { ok: false, reason: "full_check_not_reserved" };
    syncMemoryDay(visibilityUsageLane());
    pruneInflightMemory();
    const state = memoryState();
    const hit = state.cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return { ok: true, cached: hit.payload, fromCache: true };
    }
    const inflightExpires = state.inflight.get(cacheKey);
    if (inflightExpires != null && inflightExpires > Date.now()) {
      return { ok: false, reason: "in_flight" };
    }
    state.inflight.set(cacheKey, Date.now() + INFLIGHT_TTL_MS);
    return { ok: true, cached: null, fromCache: false };
  });
}

async function releaseInflightMemory(cacheKey: string): Promise<void> {
  await withMemoryLock(() => {
    memoryState().inflight.delete(cacheKey);
  });
}

async function recordApiChargeMemory(input: {
  taskId: string | null;
  micros: number;
  uncertain: boolean;
}): Promise<"recorded" | "duplicate"> {
  return withMemoryLock(() => {
    if (input.taskId) {
      const dedupeKey = `task:${input.taskId}`;
      if (memoryState().apiCharges.has(dedupeKey)) return "duplicate";
      memoryState().apiCharges.add(dedupeKey);
    }
    return "recorded";
  });
}

async function settleFullCheckMemory(runId: string, actualMicros: number): Promise<"settled" | "duplicate" | "missing"> {
  return withMemoryLock(() => {
    const lane = visibilityUsageLane();
    syncMemoryDay(lane);
    const state = memoryState();
    const run = state.fullCheckRuns.get(runId);
    if (!run) return "missing";
    if (run.settled) return "duplicate";
    run.settled = true;
    state.ledger.providerPendingMicros = Math.max(0, state.ledger.providerPendingMicros - run.reservedMicros);
    const delta = run.reservedMicros - actualMicros;
    if (delta > 0 && mayReleaseVisibilitySpend("settlement_surplus")) {
      state.ledger.microsUsed = Math.max(0, state.ledger.microsUsed - delta);
      state.ledger.toolMicrosUsed = Math.max(0, state.ledger.toolMicrosUsed - delta);
    } else if (actualMicros > run.reservedMicros) {
      const extra = actualMicros - run.reservedMicros;
      const cap = laneCapMicros(lane);
      if (state.ledger.microsUsed + extra <= cap) state.ledger.microsUsed += extra;
    }
    return "settled";
  });
}

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

async function supabaseRpc(name: string, body: unknown): Promise<Response> {
  const config = supabaseConfig();
  if (!config) throw new Error("shared_quota_not_configured");
  return fetch(`${config.url}/rest/v1/rpc/${name}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
}

async function consumeVisitorSupabase(userKey: string, userLimit: number, fullLimit: number): Promise<VisitorCheckGate> {
  try {
    const lane = visibilityUsageLane();
    const res = await supabaseRpc("visibility_consume_visitor_check", {
      p_day: dayKey(),
      p_user_key: userKey,
      p_user_limit: userLimit,
      p_full_limit: fullLimit,
      p_lane: lane,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      user_checks?: number;
      full_checks?: number;
    };
    if (!json.ok) {
      if (json.reason === "user_daily_cap" || json.reason === "full_check_cap") {
        return { ok: false, reason: json.reason };
      }
      return { ok: false, reason: "shared_quota_unavailable" };
    }
    return { ok: true, userChecks: json.user_checks ?? 0, fullChecks: json.full_checks ?? 0 };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function assertAffordableSupabase(estimated: number): Promise<AffordGate> {
  try {
    const lane = visibilityUsageLane();
    const res = await supabaseRpc("visibility_assert_full_check_affordable", {
      p_day: dayKey(),
      p_estimated_micros: estimated,
      p_lane: lane,
      p_prod_cap: visibilityDailyBudgetMicros("prod"),
      p_qa_cap: visibilityDailyBudgetMicros("qa"),
      p_pending_cap: visibilitySharedProviderPendingCapMicros(),
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      micros_used?: number;
      cap?: number;
    };
    if (!json.ok) {
      return {
        ok: false,
        reason: json.reason === "budget_cap" ? "budget_cap" : "invalid_budget",
        microsUsed: json.micros_used,
        cap: json.cap,
      };
    }
    return { ok: true, microsUsed: json.micros_used ?? 0, cap: json.cap ?? visibilityDailyBudgetMicros(lane) };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function reserveSupabase(micros: number, cacheKey: string): Promise<VisibilityBudgetGate> {
  try {
    const lane = visibilityUsageLane();
    const res = await supabaseRpc("visibility_reserve_micros", {
      p_day: dayKey(),
      p_micros: micros,
      p_cache_key: cacheKey,
      p_lane: lane,
      p_prod_cap: visibilityDailyBudgetMicros("prod"),
      p_qa_cap: visibilityDailyBudgetMicros("qa"),
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as {
      ok?: boolean;
      reason?: string;
      cached?: unknown;
      micros_used?: number;
      charged?: boolean;
    };
    if (!json.ok) {
      return { ok: false, reason: json.reason === "budget_cap" ? "budget_cap" : "shared_quota_unavailable" };
    }
    return {
      ok: true,
      cached: json.cached ?? null,
      microsUsed: json.micros_used ?? null,
      charged: json.charged ?? true,
    };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function reserveFullCheckSupabase(runId: string, reserveMicros: number): Promise<AffordGate> {
  try {
    const lane = visibilityUsageLane();
    const res = await supabaseRpc("visibility_reserve_full_check", {
      p_day: dayKey(),
      p_run_id: runId,
      p_reserve_micros: reserveMicros,
      p_lane: lane,
      p_prod_cap: visibilityDailyBudgetMicros("prod"),
      p_qa_cap: visibilityDailyBudgetMicros("qa"),
      p_pending_cap: visibilitySharedProviderPendingCapMicros(),
      p_tool_id: visibilityToolId(),
      p_tool_cap: visibilityToolDailyBudgetMicros(lane),
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as { ok?: boolean; reason?: string; micros_used?: number; cap?: number };
    if (!json.ok) {
      return {
        ok: false,
        reason:
          json.reason === "budget_cap" || json.reason === "tool_budget_cap" ? "budget_cap" : "invalid_budget",
        microsUsed: json.micros_used,
        cap: json.cap,
      };
    }
    return { ok: true, microsUsed: json.micros_used ?? 0, cap: json.cap ?? visibilityDailyBudgetMicros(lane) };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function acquireApiSlotSupabase(cacheKey: string): Promise<ApiCallSlot> {
  try {
    const runId = fullCheckBudgetContext.getStore()?.runId ?? null;
    const res = await supabaseRpc("visibility_acquire_api_slot", {
      p_cache_key: cacheKey,
      p_run_id: runId,
      p_ttl_seconds: Math.ceil(INFLIGHT_TTL_MS / 1000),
      p_cache_ttl_hours: VISIBILITY_CACHE_TTL_HOURS,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as { ok?: boolean; reason?: string; cached?: unknown; from_cache?: boolean };
    if (!json.ok) {
      if (json.reason === "in_flight") return { ok: false, reason: "in_flight" };
      if (json.reason === "full_check_not_reserved") return { ok: false, reason: "full_check_not_reserved" };
      return { ok: false, reason: "shared_quota_unavailable" };
    }
    return { ok: true, cached: json.cached ?? null, fromCache: json.from_cache ?? false };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

async function releaseInflightSupabase(cacheKey: string): Promise<void> {
  try {
    await supabaseRpc("visibility_release_inflight", { p_cache_key: cacheKey });
  } catch {
    /* non-fatal */
  }
}

async function recordApiChargeSupabase(input: {
  runId: string;
  taskId: string | null;
  provider: string;
  micros: number;
  cacheKey: string;
  uncertain: boolean;
}): Promise<void> {
  try {
    const lane = visibilityUsageLane();
    await supabaseRpc("visibility_record_api_charge", {
      p_day: dayKey(),
      p_lane: lane,
      p_run_id: input.runId,
      p_task_id: input.taskId,
      p_provider: input.provider,
      p_micros: input.micros,
      p_cache_key: input.cacheKey,
      p_uncertain: input.uncertain,
    });
  } catch {
    /* audit log must not break user response */
  }
}

async function settleFullCheckSupabase(runId: string, actualMicros: number): Promise<void> {
  try {
    await supabaseRpc("visibility_settle_full_check", {
      p_day: dayKey(),
      p_run_id: runId,
      p_actual_micros: actualMicros,
      p_lane: visibilityUsageLane(),
    });
  } catch {
    console.warn("[visibility-budget] settle failed", runId);
  }
}

export async function consumeSharedVisitorCheck(input: {
  userKey: string;
  userLimit: number;
  fullLimit: number;
}): Promise<VisitorCheckGate> {
  if (!input.userKey || input.userLimit <= 0 || input.fullLimit <= 0) {
    return { ok: false, reason: "invalid_budget" };
  }
  const store = visibilityBudgetStore();
  if (store === "memory") return consumeVisitorMemory(input.userKey, input.userLimit, input.fullLimit);
  if (store === "supabase") return consumeVisitorSupabase(input.userKey, input.userLimit, input.fullLimit);
  return { ok: false, reason: "shared_quota_unavailable" };
}

export async function assertFullCheckAffordable(estimatedMicros: number): Promise<AffordGate> {
  if (estimatedMicros <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "memory") return assertAffordableMemory(estimatedMicros, visibilityUsageLane());
  if (store === "supabase") return assertAffordableSupabase(estimatedMicros);
  return { ok: false, reason: "shared_quota_unavailable" };
}

export async function reserveVisibilitySpend(input: { micros: number; cacheKey: string }): Promise<VisibilityBudgetGate> {
  if (input.micros <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "memory") return reserveMemory(input.micros, input.cacheKey, visibilityUsageLane());
  if (store === "supabase") return reserveSupabase(input.micros, input.cacheKey);
  return { ok: false, reason: "shared_quota_not_configured" };
}

export async function beginVisibilityFullCheck(input: { runId: string; reserveMicros: number }): Promise<AffordGate> {
  if (!input.runId || input.reserveMicros <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "off") {
    if (visibilityBudgetRequired()) return { ok: false, reason: "shared_quota_unavailable" };
    return { ok: true, microsUsed: 0, cap: visibilityDailyBudgetMicros() };
  }
  if (store === "memory") return reserveFullCheckMemory(input.runId, input.reserveMicros, visibilityUsageLane());
  if (store === "supabase") return reserveFullCheckSupabase(input.runId, input.reserveMicros);
  return { ok: false, reason: "shared_quota_unavailable" };
}

export async function acquireVisibilityApiCallSlot(cacheKey: string): Promise<ApiCallSlot> {
  if (!cacheKey || cacheKey.length < 8) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "off") {
    if (visibilityBudgetRequired()) return { ok: false, reason: "full_check_not_reserved" };
    return { ok: true, cached: null, fromCache: false };
  }
  if (store === "memory") return acquireApiSlotMemory(cacheKey);
  if (store === "supabase") return acquireApiSlotSupabase(cacheKey);
  return { ok: false, reason: "shared_quota_unavailable" };
}

export async function releaseVisibilityInflight(cacheKey: string): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "memory") return releaseInflightMemory(cacheKey);
  if (store === "supabase") return releaseInflightSupabase(cacheKey);
}

export async function recordVisibilityApiCharge(input: {
  runId: string;
  provider: string;
  taskId: string | null;
  micros: number;
  cacheKey: string;
  uncertain: boolean;
}): Promise<void> {
  if (input.micros > 0) {
    if (input.uncertain) addUncertainApiSpend(input.micros);
    else addConfirmedApiSpend(input.micros);
  }
  const store = visibilityBudgetStore();
  if (store === "off") return;
  if (store === "memory") {
    await recordApiChargeMemory({
      taskId: input.taskId,
      micros: input.micros,
      uncertain: input.uncertain,
    });
    return;
  }
  if (store === "supabase") await recordApiChargeSupabase(input);
}

export async function finalizeVisibilityFullCheck(input: { runId: string }): Promise<void> {
  const ctx = fullCheckBudgetContext.getStore();
  const actualMicros = (ctx?.confirmedMicros ?? 0) + (ctx?.uncertainMicros ?? 0);
  const store = visibilityBudgetStore();
  if (store === "off") return;
  if (store === "memory") {
    await settleFullCheckMemory(input.runId, actualMicros);
    return;
  }
  if (store === "supabase") await settleFullCheckSupabase(input.runId, actualMicros);
}

export async function releaseVisibilitySpend(micros: number, reason: VisibilityReleaseReason): Promise<void> {
  if (micros <= 0 || !mayReleaseVisibilitySpend(reason)) return;
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
      const lane = visibilityUsageLane();
      syncMemoryDay(lane);
      memoryState().ledger.microsUsed = Math.max(0, memoryState().ledger.microsUsed - micros);
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    const res = await supabaseRpc("visibility_release_micros", {
      p_day: dayKey(),
      p_micros: micros,
      p_lane: visibilityUsageLane(),
      p_reason: reason,
    });
    if (!res.ok) console.warn("[visibility-budget] release rejected", res.status);
  } catch {
    console.warn("[visibility-budget] release failed");
  }
}

export async function markVisibilityChargeUncertain(input: {
  micros: number;
  cacheKey: string;
  note: string;
}): Promise<void> {
  if (input.micros <= 0) return;
  addUncertainApiSpend(input.micros);
  const store = visibilityBudgetStore();
  if (store === "memory") {
    console.warn("[visibility-budget] uncertain_charge", {
      micros: input.micros,
      cacheKey: input.cacheKey.slice(0, 12),
      note: input.note,
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    await supabaseRpc("visibility_mark_uncertain_charge", {
      p_day: dayKey(),
      p_lane: visibilityUsageLane(),
      p_micros: input.micros,
      p_cache_key: input.cacheKey,
      p_note: input.note,
    });
  } catch {
    console.warn("[visibility-budget] uncertain_charge failed");
  }
}

export async function storeVisibilityCache(cacheKey: string, payload: unknown): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
      syncMemoryDay(visibilityUsageLane());
      memoryState().cache.set(cacheKey, { at: Date.now(), payload });
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    await supabaseRpc("visibility_store_cache", { p_cache_key: cacheKey, p_payload: payload });
  } catch {
    /* cache write must not hide a finished check */
  }
}

export async function reserveVisibilityProviderMicros(input: {
  provider: string;
  micros: number;
  capMicros: number;
}): Promise<{ ok: true; microsUsed: number } | { ok: false; reason: "provider_budget_cap" | "shared_quota_unavailable" }> {
  if (input.micros <= 0 || input.capMicros <= 0) return { ok: false, reason: "provider_budget_cap" };
  const store = visibilityBudgetStore();
  if (store === "memory") {
    return withMemoryLock(() => {
      syncMemoryDay(visibilityUsageLane());
      const used = memoryState().providerDaily.get(input.provider) ?? 0;
      if (used + input.micros > input.capMicros) return { ok: false, reason: "provider_budget_cap" };
      memoryState().providerDaily.set(input.provider, used + input.micros);
      return { ok: true, microsUsed: used + input.micros };
    });
  }
  if (store !== "supabase") return { ok: false, reason: "shared_quota_unavailable" };
  try {
    const res = await supabaseRpc("visibility_reserve_provider_micros", {
      p_day: dayKey(),
      p_provider: input.provider,
      p_micros: input.micros,
      p_cap: input.capMicros,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as { ok?: boolean; reason?: string; micros_used?: number };
    if (!json.ok) return { ok: false, reason: "provider_budget_cap" };
    return { ok: true, microsUsed: json.micros_used ?? 0 };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

export async function settleVisibilityProviderMicros(input: {
  provider: string;
  reservedMicros: number;
  actualMicros: number;
  capMicros: number;
}): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
      syncMemoryDay(visibilityUsageLane());
      const used = memoryState().providerDaily.get(input.provider) ?? 0;
      if (input.actualMicros < input.reservedMicros) {
        const release = input.reservedMicros - input.actualMicros;
        memoryState().providerDaily.set(input.provider, Math.max(0, used - release));
      } else if (input.actualMicros > input.reservedMicros) {
        const extra = input.actualMicros - input.reservedMicros;
        if (used + extra <= input.capMicros) memoryState().providerDaily.set(input.provider, used + extra);
      }
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    await supabaseRpc("visibility_settle_provider_micros", {
      p_day: dayKey(),
      p_provider: input.provider,
      p_reserved_micros: input.reservedMicros,
      p_actual_micros: input.actualMicros,
      p_cap: input.capMicros,
    });
  } catch {
    /* non-fatal */
  }
}

export function providerBalancePassesFloor(balanceUsd: number): boolean {
  const balanceMicros = Math.round(balanceUsd * 1_000_000);
  const reserve = visibilityProviderBalanceReserveMicros();
  const alert = visibilityProviderLowBalanceAlertMicros();
  if (balanceMicros <= reserve) return false;
  if (balanceMicros < alert) {
    console.warn("[visibility-budget] provider_balance_low", { balanceUsd, alertUsd: alert / 1_000_000 });
  }
  return true;
}

/** Balance must cover estimated max spend and still leave provider safety reserve ($1 default). */
export function providerBalanceSupportsEstimatedSpend(balanceUsd: number, estimatedMaxUsd: number): boolean {
  const balanceMicros = Math.round(balanceUsd * 1_000_000);
  const reserve = visibilityProviderBalanceReserveMicros();
  const needMicros = Math.max(0, Math.round(estimatedMaxUsd * 1_000_000));
  return balanceMicros > reserve + needMicros;
}

export function providerBalanceLowBalanceWarning(balanceUsd: number): boolean {
  const balanceMicros = Math.round(balanceUsd * 1_000_000);
  return balanceMicros < visibilityProviderLowBalanceAlertMicros();
}