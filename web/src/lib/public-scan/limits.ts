/** Wave 2 free scan tools — infra budgets (documented in delivery report). */
export const WAVE2_SCAN_LIMITS = {
  /** Pages fetched per scan (entry + optional home/contact). */
  maxPages: 3,
  /** Hard cap on HTTP fetches including redirect hops (counted in fetch-page). */
  maxFetches: 5,
  scanBudgetMs: 18_000,
  /** Identical normalized URL + tool id — skip refetch, do not consume daily quota. */
  cacheTtlMs: 10 * 60 * 1000,
  cacheMaxEntries: 400,
  trackingTagsDailyLimit: 10,
  leadReadinessDailyLimit: 10,
  visitorCookieMaxAgeSec: 60 * 60 * 48,
  /** Per Vercel instance / Node process — not a cluster-wide global budget. */
  globalDailyPerInstance: 240,
} as const;