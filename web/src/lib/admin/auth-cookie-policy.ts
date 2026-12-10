import {
  ADMIN_REMEMBER_MARKER_COOKIE,
  ADMIN_REMEMBER_ME_MAX_AGE_SEC,
} from "./session-cookies";

export type AdminAuthCookieWriteOptions = {
  path?: string;
  domain?: string;
  maxAge?: number;
  expires?: Date;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: "lax" | "strict" | "none" | boolean;
};

export type AdminAuthCookiePersistence = "session" | "remember" | "login-remember";

export function adminRememberMeActive(markerValue: string | undefined): boolean {
  return markerValue === "1";
}

/** Resolve persistence from marker cookie and optional login-time override. */
export function resolveAdminAuthCookiePersistence(
  markerValue: string | undefined,
  loginRememberMe?: boolean,
): AdminAuthCookiePersistence {
  if (loginRememberMe === true) return "login-remember";
  if (loginRememberMe === false) return "session";
  return adminRememberMeActive(markerValue) ? "remember" : "session";
}

type CookieWrite = { name: string; value: string; options?: AdminAuthCookieWriteOptions };

/**
 * Apply Remember-me vs session policy on Supabase auth cookie writes.
 * Supabase SSR defaults to maxAge ≈ 400 days; session mode must strip lifetime.
 */
export function applyAdminAuthCookiePolicy(
  options: AdminAuthCookieWriteOptions | undefined,
  persistence: AdminAuthCookiePersistence,
): AdminAuthCookieWriteOptions {
  const secure = process.env.NODE_ENV === "production";
  const base: AdminAuthCookieWriteOptions = {
    path: "/",
    sameSite: "lax",
    secure,
    ...(options ?? {}),
  };

  if (persistence === "session") {
    delete base.maxAge;
    delete base.expires;
    return base;
  }

  base.maxAge = ADMIN_REMEMBER_ME_MAX_AGE_SEC;
  delete base.expires;
  return base;
}

export function adminRememberMarkerCookieOptions(): AdminAuthCookieWriteOptions {
  return {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ADMIN_REMEMBER_ME_MAX_AGE_SEC,
  };
}

export function writeAdminRememberMarker(
  set: (name: string, value: string, options?: AdminAuthCookieWriteOptions) => void,
  deleteCookie: (name: string) => void,
  rememberMe: boolean,
): void {
  if (rememberMe) {
    set(ADMIN_REMEMBER_MARKER_COOKIE, "1", adminRememberMarkerCookieOptions());
  } else {
    deleteCookie(ADMIN_REMEMBER_MARKER_COOKIE);
  }
}

export function applyAdminAuthCookiePolicyToBatch(
  cookiesToSet: CookieWrite[],
  persistence: AdminAuthCookiePersistence,
): CookieWrite[] {
  return cookiesToSet.map(({ name, value, options }) => ({
    name,
    value,
    options: applyAdminAuthCookiePolicy(options, persistence),
  }));
}