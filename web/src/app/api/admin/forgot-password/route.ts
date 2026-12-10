import { NextResponse } from "next/server";
import { adminAuthConfigured, createAdminServerClient } from "@/lib/admin/supabase-server";
import { adminPasswordRecoveryEligible } from "@/lib/admin/admin-recovery-eligibility";
import {
  adminPasswordRecoveryEnabled,
  adminPasswordRecoveryRedirectTo,
  PASSWORD_RECOVERY_GENERIC_MESSAGE,
} from "@/lib/admin/password-recovery";
import {
  checkAdminLoginRateLimit,
  loginRateLimitBucketKey,
  recordAdminLoginFailure,
} from "@/lib/admin/login-rate-limit";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function POST(request: Request) {
  if (!adminPasswordRecoveryEnabled()) {
    return NextResponse.json(
      { ok: false, message: "שחזור סיסמה אינו זמין בסביבה זו. פנו למנהל המערכת." },
      { status: 503 },
    );
  }
  if (!adminAuthConfigured()) {
    return NextResponse.json({ ok: false, message: PASSWORD_RECOVERY_GENERIC_MESSAGE }, { status: 200 });
  }

  const body = (await request.json()) as { email?: string };
  const email = body.email?.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ ok: true, message: PASSWORD_RECOVERY_GENERIC_MESSAGE });
  }

  const bucketKey = `recover:${loginRateLimitBucketKey(clientIp(request), email)}`;
  const rate = await checkAdminLoginRateLimit(bucketKey);
  if (rate.status === "unavailable") {
    return NextResponse.json({ ok: false, message: "המערכת אינה זמינה כרגע" }, { status: 503 });
  }
  if (!rate.ok) {
    return NextResponse.json(
      { ok: false, message: "יותר מדי ניסיונות. נסו שוב מאוחר יותר." },
      { status: 429 },
    );
  }

  const redirectTo = adminPasswordRecoveryRedirectTo(request);
  if (!redirectTo) {
    return NextResponse.json({ ok: false, message: "בקשה לא תקינה" }, { status: 400 });
  }

  const eligible = await adminPasswordRecoveryEligible(email);
  let resetInvoked = false;
  let resetErrorSummary: string | null = null;
  if (eligible && process.env.ADWRKS_E2E_MOCK_ADMIN_RPC !== "allow") {
    try {
      const supabase = await createAdminServerClient();
      resetInvoked = true;
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) {
        resetErrorSummary = error.message?.slice(0, 120) ?? String(error.status ?? "error");
        await recordAdminLoginFailure(bucketKey);
      }
    } catch (err) {
      resetErrorSummary =
        err instanceof Error ? err.message.slice(0, 120) : "reset_password_for_email_exception";
      await recordAdminLoginFailure(bucketKey);
    }
  }

  console.info("[admin-recovery] outcome", {
    lane: process.env.AGENCY_DATA_LANE ?? "unset",
    eligible,
    reset_invoked: resetInvoked,
    reset_error: resetErrorSummary,
    redirect_host: (() => {
      try {
        return new URL(redirectTo).host;
      } catch {
        return "invalid";
      }
    })(),
  });

  return NextResponse.json({ ok: true, message: PASSWORD_RECOVERY_GENERIC_MESSAGE });
}