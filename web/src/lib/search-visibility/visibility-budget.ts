import { createHash } from "node:crypto";

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

export type VisibilityBudgetGate =
  | { ok: true; cached: unknown | null; creditsUsed: number | null }
  | { ok: false; reason: "credit_cap" | "shared_quota_not_configured" | "shared_quota_unavailable" | "invalid_budget" };

type MemoryLedger = { day: string; creditsUsed: number };
type MemoryCache = { at: number; payload: unknown };

function memoryState(): { ledger: MemoryLedger; cache: Map<string, MemoryCache>; chain: Promise<void> } {
  const g = globalThis as typeof globalThis & {
    __adwrksVisibilityBudget?: { ledger: MemoryLedger; cache: Map<string, MemoryCache>; chain: Promise<void> };
  };
  if (!g.__adwrksVisibilityBudget) {
    g.__adwrksVisibilityBudget = {
      ledger: { day: "", creditsUsed: 0 },
      cache: new Map(),
      chain: Promise.resolve(),
    };
  }
  return g.__adwrksVisibilityBudget;
}

export function visibilityDailyCreditCap(): number {
  const parsed = Number.parseInt(process.env.VISIBILITY_DAILY_CREDIT_CAP ?? "40", 10);
  return Number.isFinite(parsed) ? Math.max(1, parsed) : 40;
}

export function visibilityCreditReserve(): number {
  const parsed = Number.parseInt(process.env.VISIBILITY_CREDIT_RESERVE ?? "20", 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 20;
}

export function visibilityBudgetStore(): "memory" | "supabase" | "off" {
  const raw = process.env.VISIBILITY_BUDGET_STORE?.trim().toLowerCase();
  if (raw === "memory") return "memory";
  if (raw === "off") return "off";
  if (process.env.SUPABASE_URL?.trim() && (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim()) {
    return "supabase";
  }
  return "off";
}

function dayKey(): string {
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

async function reserveMemory(credits: number, cacheKey: string): Promise<VisibilityBudgetGate> {
  return withMemoryLock(() => {
    const state = memoryState();
    const hit = state.cache.get(cacheKey);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return { ok: true, cached: hit.payload, creditsUsed: null };
    }
    const today = dayKey();
    if (state.ledger.day !== today) state.ledger = { day: today, creditsUsed: 0 };
    const cap = visibilityDailyCreditCap();
    if (state.ledger.creditsUsed + credits > cap) return { ok: false, reason: "credit_cap" };
    state.ledger.creditsUsed += credits;
    return { ok: true, cached: null, creditsUsed: state.ledger.creditsUsed };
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

async function reserveSupabase(credits: number, cacheKey: string): Promise<VisibilityBudgetGate> {
  try {
    const res = await supabaseRpc("visibility_reserve_credits", {
      p_day: dayKey(),
      p_credits: credits,
      p_daily_cap: visibilityDailyCreditCap(),
      p_cache_key: cacheKey,
    });
    if (!res.ok) return { ok: false, reason: "shared_quota_unavailable" };
    const json = (await res.json()) as { ok?: boolean; reason?: string; cached?: unknown; credits_used?: number };
    if (!json.ok) {
      return { ok: false, reason: json.reason === "credit_cap" ? "credit_cap" : "shared_quota_unavailable" };
    }
    return { ok: true, cached: json.cached ?? null, creditsUsed: json.credits_used ?? null };
  } catch {
    return { ok: false, reason: "shared_quota_unavailable" };
  }
}

export async function reserveVisibilitySpend(input: {
  credits: number;
  cacheKey: string;
}): Promise<VisibilityBudgetGate> {
  if (input.credits <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "memory") return reserveMemory(input.credits, input.cacheKey);
  if (store === "supabase") return reserveSupabase(input.credits, input.cacheKey);
  return { ok: false, reason: "shared_quota_not_configured" };
}

export async function releaseVisibilitySpend(credits: number): Promise<void> {
  if (credits <= 0) return;
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
      const state = memoryState();
      if (state.ledger.day !== dayKey()) return;
      state.ledger.creditsUsed = Math.max(0, state.ledger.creditsUsed - credits);
    });
    return;
  }
  if (store !== "supabase") return;
  try {
    const res = await supabaseRpc("visibility_release_credits", { p_day: dayKey(), p_credits: credits });
    if (!res.ok) {
      console.warn("[visibility-budget] release failed", res.status);
    }
  } catch {
    console.warn("[visibility-budget] release failed");
  }
}

export async function storeVisibilityCache(cacheKey: string, payload: unknown): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "memory") {
    await withMemoryLock(() => {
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
