import { SITE } from "@/lib/site";

const ADMIN_ACTION_HEADER = "x-adwrks-admin-action";

/** Same-origin guard for admin mutations (cookie session + CSRF header). */
export function assertAdminMutationRequest(request: Request): boolean {
  const header = request.headers.get(ADMIN_ACTION_HEADER);
  if (header !== "1") return false;

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const siteUrl = SITE.domain.startsWith("http") ? SITE.domain : `https://${SITE.domain}`;
  const siteHost = new URL(siteUrl).hostname;
  const allowed = new Set([new URL(siteUrl).origin, `https://www.${siteHost}`]);
  if (process.env.VERCEL_URL) {
    allowed.add(`https://${process.env.VERCEL_URL}`);
  }

  if (origin) {
    try {
      return allowed.has(new URL(origin).origin);
    } catch {
      return false;
    }
  }
  if (referer) {
    try {
      const ref = new URL(referer);
      return allowed.has(ref.origin) || ref.hostname.endsWith(".vercel.app");
    } catch {
      return false;
    }
  }
  return false;
}

export const ADMIN_ACTION_HEADER_NAME = ADMIN_ACTION_HEADER;