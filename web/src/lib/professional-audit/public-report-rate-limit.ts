const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 30;

export function publicReportRateLimitKey(ip: string | null): string {
  const raw = ip?.trim() || "unknown";
  return raw.slice(0, 64);
}

export function checkPublicReportRateLimit(key: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const row = buckets.get(key);
  if (!row || now > row.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }
  if (row.count >= MAX_PER_WINDOW) {
    return { allowed: false, retryAfterSec: Math.ceil((row.resetAt - now) / 1000) };
  }
  row.count += 1;
  return { allowed: true };
}