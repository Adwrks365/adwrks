import { createHash } from "node:crypto";
import { createAdminServiceClient } from "./supabase-server";

const MAX_ATTEMPTS = 8;
const LOCK_SECONDS = 900;

export function loginRateLimitBucketKey(ip: string, email: string): string {
  const day = new Date().toISOString().slice(0, 10);
  const raw = `${day}|${ip}|${email.trim().toLowerCase()}`;
  return createHash("sha256").update(raw).digest("hex").slice(0, 48);
}

export type LoginRateLimitResult =
  | { ok: true }
  | { ok: false; retryAfterSeconds?: number };

function rpcUnavailable(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "PGRST202" ||
    Boolean(error.message?.includes("agency_admin_login")) ||
    error.code === "42P01"
  );
}

/** Distributed via Supabase RPC when SQL applied; fail-open if RPC/table missing. */
export async function checkAdminLoginRateLimit(bucketKey: string): Promise<LoginRateLimitResult> {
  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase.rpc("agency_admin_login_check", {
      p_bucket_key: bucketKey,
      p_max_attempts: MAX_ATTEMPTS,
    });
    if (error) {
      if (rpcUnavailable(error)) return { ok: true };
      console.error("[admin-login] rate_check_error", { code: error.code, message: error.message });
      return { ok: true };
    }
    if (data?.allowed !== false) return { ok: true };
    return {
      ok: false,
      retryAfterSeconds:
        typeof data?.retry_after_seconds === "number" ? data.retry_after_seconds : LOCK_SECONDS,
    };
  } catch (err) {
    console.error("[admin-login] rate_check_failed", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return { ok: true };
  }
}

export async function recordAdminLoginFailure(bucketKey: string): Promise<void> {
  try {
    const supabase = createAdminServiceClient();
    const { error } = await supabase.rpc("agency_admin_login_bump", {
      p_bucket_key: bucketKey,
      p_max_attempts: MAX_ATTEMPTS,
      p_lock_seconds: LOCK_SECONDS,
    });
    if (error && !rpcUnavailable(error)) {
      console.error("[admin-login] rate_bump_error", { code: error.code, message: error.message });
    }
  } catch {
    /* fail-open */
  }
}

export async function clearAdminLoginRateLimit(bucketKey: string): Promise<void> {
  try {
    const supabase = createAdminServiceClient();
    await supabase.rpc("agency_admin_login_clear", { p_bucket_key: bucketKey });
  } catch {
    /* optional */
  }
}