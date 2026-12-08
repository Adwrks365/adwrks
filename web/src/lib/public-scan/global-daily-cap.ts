import { WAVE2_SCAN_LIMITS } from "./limits";

type Bucket = { date: string; count: number };

function store(): Map<string, Bucket> {
  const g = globalThis as typeof globalThis & { __adwrksWave2GlobalDaily?: Map<string, Bucket> };
  if (!g.__adwrksWave2GlobalDaily) g.__adwrksWave2GlobalDaily = new Map();
  return g.__adwrksWave2GlobalDaily;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Per-serverless-instance global cap (not shared across Vercel instances).
 * Fail closed when cap exceeded.
 */
export function tryConsumeGlobalScanSlot(toolId: "tracking_tags" | "lead_readiness"): boolean {
  const cap = WAVE2_SCAN_LIMITS.globalDailyPerInstance;
  if (!cap || cap <= 0) return true;
  const key = `${toolId}:${today()}`;
  const bucket = store().get(key);
  const used = bucket?.date === today() ? bucket.count : 0;
  if (used >= cap) return false;
  store().set(key, { date: today(), count: used + 1 });
  return true;
}

export function readGlobalScanUsed(toolId: "tracking_tags" | "lead_readiness"): {
  cap: number;
  used: number;
  scope: "per_instance";
} {
  const cap = WAVE2_SCAN_LIMITS.globalDailyPerInstance;
  const key = `${toolId}:${today()}`;
  const bucket = store().get(key);
  const used = bucket?.date === today() ? bucket.count : 0;
  return { cap, used, scope: "per_instance" };
}