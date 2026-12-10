import { getAgencyDataLane } from "./agency-lane";
import { isAdminTrustedOrigin } from "./admin-trusted-origins";

/**
 * Active only when AGENCY_ADMIN_PASSWORD_RECOVERY=1 and lane policy allows.
 * Preview: enabled by default flag. Production: requires AGENCY_ADMIN_PASSWORD_RECOVERY_PROD=1 (owner flip).
 */
export function adminPasswordRecoveryEnabled(): boolean {
  if (process.env.AGENCY_ADMIN_PASSWORD_RECOVERY?.trim() !== "1") return false;
  const lane = getAgencyDataLane();
  if (lane === "preview") return true;
  if (lane === "prod") {
    return process.env.AGENCY_ADMIN_PASSWORD_RECOVERY_PROD?.trim() === "1";
  }
  return false;
}

/** Same-origin admin reset path only — prevents open redirect. */
export function adminPasswordRecoveryRedirectOrigin(request: Request): string | null {
  const origin = new URL(request.url).origin;
  return isAdminTrustedOrigin(origin) ? origin : null;
}

export function adminPasswordRecoveryRedirectTo(request: Request): string | null {
  const origin = adminPasswordRecoveryRedirectOrigin(request);
  if (!origin) return null;
  return `${origin}/admin/reset-password/`;
}

/** Post-auth callback target — fixed admin paths only. */
export function adminPasswordRecoverySafeNextPath(next: string | null | undefined): string {
  const fallback = "/admin/reset-password/";
  if (!next?.trim()) return fallback;
  const path = next.trim();
  if (path === "/admin/reset-password" || path === "/admin/reset-password/") return fallback;
  return fallback;
}

export const PASSWORD_RECOVERY_GENERIC_MESSAGE =
  "אם כתובת האימייל קיימת במערכת, נשלח אליה קישור לאיפוס סיסמה. בדקו גם בתיקיית הספאם.";