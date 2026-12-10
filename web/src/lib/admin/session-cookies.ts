/** Marker cookie: auth refresh re-applies maxAge when value is "1". Not a password store. */
export const ADMIN_REMEMBER_MARKER_COOKIE = "adwrks_admin_remember";

/** Max cookie lifetime when "remember me" is checked (30 days). Subject to Supabase refresh/JWT project limits. */
export const ADMIN_REMEMBER_ME_MAX_AGE_SEC = 60 * 60 * 24 * 30;

export type AdminSessionCookieMode = "session" | "remember";

export function adminSessionCookieMaxAge(mode: AdminSessionCookieMode): number | undefined {
  return mode === "remember" ? ADMIN_REMEMBER_ME_MAX_AGE_SEC : undefined;
}