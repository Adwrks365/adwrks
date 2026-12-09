import { publicScanQuotaLane, type PublicScanToolId } from "./public-scan-config";
import type { BeginScanResult, PublicScanQuotaView } from "./public-scan-quota";

type Limits = {
  visitor: number;
  tool: number;
  combined: number;
  cacheTtl: number;
  errorTtl: number;
  inflightTtl: number;
};

type CacheRow = { payload: unknown; outcome: string; expiresAt: number };

function state() {
  const g = globalThis as typeof globalThis & {
    __adwrksPublicScanMemory?: {
      visitors: Map<string, number>;
      tools: Map<string, number>;
      combined: number;
      cache: Map<string, CacheRow>;
      inflight: Map<string, { scanId: string; expiresAt: number }>;
      day: string;
      lane: string;
    };
  };
  if (!g.__adwrksPublicScanMemory) {
    g.__adwrksPublicScanMemory = {
      visitors: new Map(),
      tools: new Map(),
      combined: 0,
      cache: new Map(),
      inflight: new Map(),
      day: "",
      lane: "",
    };
  }
  return g.__adwrksPublicScanMemory;
}

function syncDay(day: string) {
  const s = state();
  const lane = publicScanQuotaLane();
  if (s.day !== day || s.lane !== lane) {
    s.lane = lane;
    s.day = day;
    s.visitors.clear();
    s.tools.clear();
    s.combined = 0;
    s.cache.clear();
    s.inflight.clear();
  }
}

function purge(now: number) {
  const s = state();
  for (const [k, v] of s.cache.entries()) {
    if (v.expiresAt <= now) s.cache.delete(k);
  }
  for (const [k, v] of s.inflight.entries()) {
    if (v.expiresAt <= now) s.inflight.delete(k);
  }
}

export function readQuota(
  day: string,
  visitorKey: string,
  toolId: PublicScanToolId,
  visitorLimit: number,
  toolLimit: number,
  combinedLimit: number,
): PublicScanQuotaView {
  syncDay(day);
  const vKey = `${visitorKey}:${toolId}`;
  const vUsed = state().visitors.get(vKey) ?? 0;
  const tUsed = state().tools.get(toolId) ?? 0;
  const cUsed = state().combined;
  const visitorRemaining = Math.max(0, visitorLimit - vUsed);
  return {
    ok: true,
    limit: visitorLimit,
    remaining: visitorRemaining,
    used: vUsed,
    visitorRemaining,
    toolRemaining: Math.max(0, toolLimit - tUsed),
    combinedRemaining: Math.max(0, combinedLimit - cUsed),
  };
}

export function beginScan(
  day: string,
  visitorKey: string,
  toolId: PublicScanToolId,
  cacheKey: string,
  scanId: string,
  lim: Limits,
): BeginScanResult {
  syncDay(day);
  const now = Date.now();
  purge(now);
  const hit = state().cache.get(cacheKey);
  if (hit && hit.expiresAt > now && hit.outcome !== "error") {
    return { ok: true, fromCache: true, cached: hit.payload, charged: false };
  }
  const inflight = state().inflight.get(cacheKey);
  if (inflight && inflight.expiresAt > now && inflight.scanId !== scanId) {
    return { ok: false, reason: "in_flight" };
  }

  const vKey = `${visitorKey}:${toolId}`;
  const vUsed = state().visitors.get(vKey) ?? 0;
  const tUsed = state().tools.get(toolId) ?? 0;
  const cUsed = state().combined;
  if (vUsed >= lim.visitor) return { ok: false, reason: "visitor_cap" };
  if (tUsed >= lim.tool) return { ok: false, reason: "tool_cap" };
  if (cUsed >= lim.combined) return { ok: false, reason: "combined_cap" };

  state().visitors.set(vKey, vUsed + 1);
  state().tools.set(toolId, tUsed + 1);
  state().combined = cUsed + 1;
  state().inflight.set(cacheKey, { scanId, expiresAt: now + lim.inflightTtl * 1000 });

  return {
    ok: true,
    fromCache: false,
    charged: true,
    scanId,
    visitorRemaining: lim.visitor - vUsed - 1,
    toolRemaining: lim.tool - tUsed - 1,
    combinedRemaining: lim.combined - cUsed - 1,
  };
}

export function finishScan(
  cacheKey: string,
  scanId: string,
  payload: unknown,
  outcome: "ok" | "ok_partial" | "error",
  lim: Limits,
): boolean {
  const row = state().inflight.get(cacheKey);
  if (!row || row.scanId !== scanId) return false;
  const now = Date.now();
  if (outcome === "ok" || outcome === "ok_partial") {
    state().cache.set(cacheKey, {
      payload,
      outcome,
      expiresAt: now + lim.cacheTtl * 1000,
    });
  } else if (lim.errorTtl > 0) {
    state().cache.set(cacheKey, {
      payload,
      outcome: "error",
      expiresAt: now + lim.errorTtl * 1000,
    });
  }
  state().inflight.delete(cacheKey);
  return true;
}

export function abortScan(cacheKey: string, scanId: string): void {
  const row = state().inflight.get(cacheKey);
  if (row?.scanId === scanId) state().inflight.delete(cacheKey);
}