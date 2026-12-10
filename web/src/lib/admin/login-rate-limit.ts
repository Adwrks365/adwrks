import { createAdminServiceClient } from "./supabase-server";
import { loginRateLimitBucketKey } from "./login-rate-limit-bucket";

export { loginRateLimitBucketKey };

const MAX_ATTEMPTS = 8;
const LOCK_SECONDS = 900;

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

export type LoginRateLimitServiceState =
  | { status: "ok" }
  | { status: "unavailable" };

/** Distributed via Supabase RPC when SQL applied; fail-closed if RPC/table missing. */
export async function checkAdminLoginRateLimit(
  bucketKey: string,
): Promise<LoginRateLimitResult & LoginRateLimitServiceState> {
  if (process.env.ADWRKS_E2E_MOCK_ADMIN_RPC === "allow") {
    return { ok: true, status: "ok" };
  }
  try {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase.rpc("agency_admin_login_check", {
      p_bucket_key: bucketKey,
      p_max_attempts: MAX_ATTEMPTS,
    });
    if (error) {
      if (rpcUnavailable(error)) {
        console.error("[admin-login] rate_limit_rpc_unavailable", { code: error.code });
        return { ok: false, status: "unavailable", retryAfterSeconds: 60 };
      }
      console.error("[admin-login] rate_check_error", { code: error.code, message: error.message });
      return { ok: false, status: "unavailable", retryAfterSeconds: 60 };
    }
    if (data?.allowed !== false) return { ok: true, status: "ok" };
    return {
      ok: false,
      status: "ok",
      retryAfterSeconds:
        typeof data?.retry_after_seconds === "number" ? data.retry_after_seconds : LOCK_SECONDS,
    };
  } catch (err) {
    console.error("[admin-login] rate_check_failed", {
      message: err instanceof Error ? err.message : "unknown",
    });
    return { ok: false, status: "unavailable", retryAfterSeconds: 60 };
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