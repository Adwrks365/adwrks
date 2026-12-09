import { getAgencyDataLane } from "./agency-lane";

/** Preview-only until owner approves global Auth redirect + SMTP. No emails without this + Supabase config. */
export function adminPasswordRecoveryEnabled(): boolean {
  if (process.env.AGENCY_ADMIN_PASSWORD_RECOVERY?.trim() !== "1") return false;
  return getAgencyDataLane() === "preview";
}

/** Same-origin admin reset path only — prevents open redirect. */
export function adminPasswordRecoveryRedirectOrigin(request: Request): string | null {
  const url = new URL(request.url);
  const origin = url.origin;
  try {
    const host = url.hostname;
    if (host.endsWith(".vercel.app")) return origin;
    if (host === "localhost" || host === "127.0.0.1") return origin;
    if (host === "adwrks.co.il" || host === "www.adwrks.co.il") return origin;
  } catch {
    return null;
  }
  if (process.env.VERCEL_URL && url.hostname === process.env.VERCEL_URL) return origin;
  return null;
}

export function adminPasswordRecoveryRedirectTo(request: Request): string | null {
  const origin = adminPasswordRecoveryRedirectOrigin(request);
  if (!origin) return null;
  return `${origin}/admin/reset-password/`;
}

export const PASSWORD_RECOVERY_GENERIC_MESSAGE =
  "אם כתובת האימייל קיימת במערכת, נשלח אליה קישור לאיפוס סיסמה. בדקו גם בתיקיית הספאם.";