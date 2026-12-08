import { WAVE2_SCAN_LIMITS } from "./limits";

type Entry<T> = { at: number; value: T };

const store = new Map<string, Entry<unknown>>();

export function readScanCache<T>(key: string): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > WAVE2_SCAN_LIMITS.cacheTtlMs) {
    store.delete(key);
    return null;
  }
  return hit.value as T;
}

export function writeScanCache<T>(key: string, value: T): void {
  if (store.size >= WAVE2_SCAN_LIMITS.cacheMaxEntries) {
    const oldest = store.keys().next().value;
    if (oldest) store.delete(oldest);
  }
  store.set(key, { at: Date.now(), value });
}