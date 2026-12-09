export type PublicScanToolId = "tracking_tags" | "lead_readiness";
export type PublicScanQuotaLane = "prod" | "preview";

/** Isolates Preview counters/cache from future Production on the same Supabase project. */
export function publicScanQuotaLane(): PublicScanQuotaLane {
  const raw = process.env.PUBLIC_SCAN_QUOTA_LANE?.trim().toLowerCase();
  if (raw === "preview" || raw === "prod") return raw;
  if (process.env.VERCEL_ENV === "preview") return "preview";
  return "prod";
}

function intEnv(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

/** Bump to invalidate cached scan payloads when detection engine changes (no SQL purge). */
export function publicScanEngineRevision(toolId: PublicScanToolId): string {
  if (toolId === "tracking_tags") return "wave2-tags-js-v2";
  return "wave2-lead-email-v2";
}

export const PUBLIC_SCAN_DEFAULTS = {
  visitorDailyLimit: 5,
  toolDailyLimit: 50,
  combinedDailyLimit: 100,
  cacheTtlSeconds: 3600,
  errorCacheTtlSeconds: 120,
  inflightTtlSeconds: 90,
  payloadMaxBytes: 65_536,
} as const;

export function publicScanVisitorDailyLimit(): number {
  return intEnv("PUBLIC_SCAN_VISITOR_DAILY_LIMIT", PUBLIC_SCAN_DEFAULTS.visitorDailyLimit);
}

export function publicScanToolDailyLimit(): number {
  return intEnv("PUBLIC_SCAN_TOOL_DAILY_LIMIT", PUBLIC_SCAN_DEFAULTS.toolDailyLimit);
}

export function publicScanCombinedDailyLimit(): number {
  return intEnv("PUBLIC_SCAN_COMBINED_DAILY_LIMIT", PUBLIC_SCAN_DEFAULTS.combinedDailyLimit);
}

export function publicScanCacheTtlSeconds(): number {
  return intEnv("PUBLIC_SCAN_CACHE_TTL_SECONDS", PUBLIC_SCAN_DEFAULTS.cacheTtlSeconds);
}

export function publicScanErrorCacheTtlSeconds(): number {
  return intEnv("PUBLIC_SCAN_ERROR_CACHE_TTL_SECONDS", PUBLIC_SCAN_DEFAULTS.errorCacheTtlSeconds);
}

export function publicScanInflightTtlSeconds(): number {
  return intEnv("PUBLIC_SCAN_INFLIGHT_TTL_SECONDS", PUBLIC_SCAN_DEFAULTS.inflightTtlSeconds);
}

export function publicScanPayloadMaxBytes(): number {
  return intEnv("PUBLIC_SCAN_PAYLOAD_MAX_BYTES", PUBLIC_SCAN_DEFAULTS.payloadMaxBytes);
}