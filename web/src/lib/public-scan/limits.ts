import { PUBLIC_SCAN_DEFAULTS, publicScanCacheTtlSeconds } from "./public-scan-config";

/** Wave 2 scan runtime limits (HTTP only — quotas via Supabase public_scan_*). */
export const WAVE2_SCAN_LIMITS = {
  maxPages: 3,
  maxFetches: 5,
  scanBudgetMs: 18_000,
  cacheTtlMs: publicScanCacheTtlSeconds() * 1000,
  visitorDailyLimit: PUBLIC_SCAN_DEFAULTS.visitorDailyLimit,
} as const;