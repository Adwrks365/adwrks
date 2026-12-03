import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";

const TTL_MS = 24 * 60 * 60 * 1000;

type MemoryEntry = { expiresAt: number; report: DomainAuthorityReport };

/** Per-instance inflight dedup; success-only TTL when Next Data Cache is unavailable (tests). */
const memorySuccess = new Map<string, MemoryEntry>();
const inflight = new Map<string, Promise<DomainAuthorityReport>>();

export class DomainAuthorityCacheSkip extends Error {
  constructor(readonly report: DomainAuthorityReport) {
    super("domain_authority_not_cacheable");
    this.name = "DomainAuthorityCacheSkip";
  }
}

export function cacheKey(domain: string): string {
  return domain.replace(/^www\./i, "").toLowerCase();
}

export function useMemoryOnlyDomainAuthorityCache(): boolean {
  const forced = (process.env.DOMAIN_AUTHORITY_CACHE ?? "").trim().toLowerCase();
  return forced === "memory" || process.env.NODE_ENV === "test" || process.env.VITEST === "true";
}

export function getMemoryCachedDomainAuthority(domain: string): DomainAuthorityReport | null {
  const key = cacheKey(domain);
  const row = memorySuccess.get(key);
  if (!row || row.expiresAt <= Date.now()) {
    if (row) memorySuccess.delete(key);
    return null;
  }
  return row.report;
}

function setMemorySuccessCache(domain: string, report: DomainAuthorityReport): void {
  if (!report.available) return;
  memorySuccess.set(cacheKey(domain), { report, expiresAt: Date.now() + TTL_MS });
}

/**
 * Successful responses only — failures are not written to memory TTL.
 * Vercel persistence is applied in `domain-authority.ts` via `unstable_cache` (Data Cache).
 * `DOMAIN_AUTHORITY_CACHE=memory` forces per-instance memory only (documented limitation).
 */
export async function withDomainAuthorityCache(
  domain: string,
  _locale: BusinessVisibilityLocale,
  fetcher: () => Promise<DomainAuthorityReport>,
): Promise<DomainAuthorityReport> {
  const mem = getMemoryCachedDomainAuthority(domain);
  if (mem) return mem;

  const key = cacheKey(domain);
  const running = inflight.get(key);
  if (running) return running;

  const job = (async () => {
    try {
      const report = await fetcher();
      setMemorySuccessCache(domain, report);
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
  memorySuccess.clear();
  inflight.clear();
}