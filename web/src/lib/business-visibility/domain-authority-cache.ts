import type { DomainAuthorityReport } from "./types";

const TTL_MS = 24 * 60 * 60 * 1000;

type Entry = { expiresAt: number; report: DomainAuthorityReport };

const cache = new Map<string, Entry>();
const inflight = new Map<string, Promise<DomainAuthorityReport>>();

function cacheKey(domain: string): string {
  return domain.replace(/^www\./i, "").toLowerCase();
}

export function getCachedDomainAuthority(domain: string): DomainAuthorityReport | null {
  const key = cacheKey(domain);
  const row = cache.get(key);
  if (!row || row.expiresAt <= Date.now()) {
    if (row) cache.delete(key);
    return null;
  }
  return row.report;
}

export function setCachedDomainAuthority(domain: string, report: DomainAuthorityReport): void {
  cache.set(cacheKey(domain), { report, expiresAt: Date.now() + TTL_MS });
}

/** One live fetch per domain at a time; 24h cache after success or failure snapshot. */
export async function withDomainAuthorityCache(
  domain: string,
  fetcher: () => Promise<DomainAuthorityReport>,
): Promise<DomainAuthorityReport> {
  const cached = getCachedDomainAuthority(domain);
  if (cached) return cached;

  const key = cacheKey(domain);
  const running = inflight.get(key);
  if (running) return running;

  const job = (async () => {
    try {
      const report = await fetcher();
      setCachedDomainAuthority(domain, report);
      return report;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, job);
  return job;
}

/** Test helper */
export function clearDomainAuthorityCacheForTests(): void {
  cache.clear();
  inflight.clear();
}