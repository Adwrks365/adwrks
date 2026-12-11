import { createAdminServiceClient } from "@/lib/admin/supabase-server";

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

function shareSqlRateLimitEnabled(): boolean {
  return process.env.PROFESSIONAL_AUDIT_REPORT_SHARE_SQL?.trim() === "1";
}

export async function checkPublicReportRateLimitAsync(
  key: string,
): Promise<{ allowed: boolean; retryAfterSec?: number; backend: "sql" | "memory" }> {
  if (shareSqlRateLimitEnabled()) {
    try {
      const supabase = createAdminServiceClient();
      const { data, error } = await supabase.rpc("professional_audit_public_share_rate", {
        p_bucket: key,
        p_max: MAX_PER_WINDOW,
        p_window_sec: Math.floor(WINDOW_MS / 1000),
      });
      if (!error && data && typeof data === "object") {
        const j = data as { allowed?: boolean; retry_after_sec?: number };
        return {
          allowed: Boolean(j.allowed),
          retryAfterSec: j.retry_after_sec,
          backend: "sql",
        };
      }
    } catch {
      /* fall through */
    }
  }
  const mem = checkPublicReportRateLimit(key);
  return { ...mem, backend: "memory" };
}