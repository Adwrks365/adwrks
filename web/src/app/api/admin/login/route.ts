import { NextResponse } from "next/server";
import { createAdminServerClient, adminAuthConfigured } from "@/lib/admin/supabase-server";
import {
  checkAdminLoginRateLimit,
  clearAdminLoginRateLimit,
  loginRateLimitBucketKey,
  recordAdminLoginFailure,
} from "@/lib/admin/login-rate-limit";
import { adminProfileMatchesDeploymentLane } from "@/lib/admin/profile-env-lane";
import { cookies } from "next/headers";
import {
  adminSessionCookieMaxAge,
  ADMIN_REMEMBER_MARKER_COOKIE,
  ADMIN_REMEMBER_ME_MAX_AGE_SEC,
} from "@/lib/admin/session-cookies";

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

const GENERIC_AUTH_FAIL = "אימייל או סיסמה שגויים";

export async function POST(request: Request) {
  if (!adminAuthConfigured()) {
    return NextResponse.json({ ok: false, message: "המערכת אינה זמינה כרגע" }, { status: 503 });
  }
  const body = (await request.json()) as {
    email?: string;
    password?: string;
    rememberMe?: boolean;
  };
  const email = body.email?.trim();
  const password = body.password;
  const rememberMe = body.rememberMe === true;
  if (!email || !password) {
    return NextResponse.json({ ok: false, message: GENERIC_AUTH_FAIL }, { status: 400 });
  }

  const bucketKey = loginRateLimitBucketKey(clientIp(request), email);
  const rate = await checkAdminLoginRateLimit(bucketKey);
  if (rate.status === "unavailable") {
    return NextResponse.json({ ok: false, message: "המערכת אינה זמינה כרגע" }, { status: 503 });
  }
  if (!rate.ok) {
    return NextResponse.json(
      { ok: false, message: "יותר מדי ניסיונות התחברות. נסו שוב מאוחר יותר." },
      { status: 429 },
    );
  }

  const cookieMaxAgeSec = adminSessionCookieMaxAge(rememberMe ? "remember" : "session");
  const supabase = await createAdminServerClient(
    typeof cookieMaxAgeSec === "number" ? { cookieMaxAgeSec } : undefined,
  );
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    await recordAdminLoginFailure(bucketKey);
    return NextResponse.json({ ok: false, message: GENERIC_AUTH_FAIL }, { status: 401 });
  }

  const bannedUntil = (data.user as { banned_until?: string | null }).banned_until;
  if (bannedUntil && new Date(bannedUntil).getTime() > Date.now()) {
    await supabase.auth.signOut();
    return NextResponse.json({ ok: false, message: GENERIC_AUTH_FAIL }, { status: 403 });
  }

  const { data: profile } = await supabase
    .from("agency_admin_profiles")
    .select("role, is_active, env_lane")
    .eq("user_id", data.user.id)
    .maybeSingle();

  const envLane = (profile as { env_lane?: string } | null)?.env_lane;
  if (!profile?.role || profile.is_active === false || !adminProfileMatchesDeploymentLane(envLane)) {
    await supabase.auth.signOut();
    await recordAdminLoginFailure(bucketKey);
    return NextResponse.json({ ok: false, message: GENERIC_AUTH_FAIL }, { status: 403 });
  }

  await clearAdminLoginRateLimit(bucketKey);

  const jar = await cookies();
  if (rememberMe) {
    jar.set(ADMIN_REMEMBER_MARKER_COOKIE, "1", {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ADMIN_REMEMBER_ME_MAX_AGE_SEC,
    });
  } else {
    jar.delete(ADMIN_REMEMBER_MARKER_COOKIE);
  }

  return NextResponse.json({
    ok: true,
    rememberMe,
    sessionPolicy: rememberMe
      ? { type: "persistent", maxAgeDays: ADMIN_REMEMBER_ME_MAX_AGE_SEC / 86400 }
      : { type: "session", note: "session_cookie_until_browser_close" },
  });
}