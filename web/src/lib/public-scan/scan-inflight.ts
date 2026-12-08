const inflight = new Map<string, Promise<unknown>>();

/** One active scan per cache key per instance — concurrent duplicates share the same promise. */
export function runScanDeduped<T>(key: string, run: () => Promise<T>): Promise<T> {
  const existing = inflight.get(key);
  if (existing) return existing as Promise<T>;
  const promise = run().finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, promise);
  return promise;
}