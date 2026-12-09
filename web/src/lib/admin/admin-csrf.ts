import { SITE } from "@/lib/site";

const ADMIN_ACTION_HEADER = "x-adwrks-admin-action";

function buildAllowedOrigins(): Set<string> {
  const siteUrl = SITE.domain.startsWith("http") ? SITE.domain : `https://${SITE.domain}`;
  const siteHost = new URL(siteUrl).hostname;
  const allowed = new Set([new URL(siteUrl).origin, `https://www.${siteHost}`]);

  for (const key of ["VERCEL_URL", "VERCEL_BRANCH_URL", "NEXT_PUBLIC_VERCEL_URL"] as const) {
    const raw = process.env[key]?.trim();
    if (!raw) continue;
    const host = raw.replace(/^https?:\/\//, "").replace(/\/$/, "");
    allowed.add(`https://${host}`);
  }
  return allowed;
}

function originAllowed(origin: string, allowed: Set<string>): boolean {
  try {
    const u = new URL(origin);
    if (allowed.has(u.origin)) return true;
    if (u.hostname.endsWith(".vercel.app")) return true;
    return false;
  } catch {
    return false;
  }
}

/** Same-origin guard for admin mutations (cookie session + CSRF header). */
export function assertAdminMutationRequest(request: Request): boolean {
  const header = request.headers.get(ADMIN_ACTION_HEADER);
  if (header !== "1") return false;

  const allowed = buildAllowedOrigins();
  const origin = request.headers.get("origin");
  if (origin) return originAllowed(origin, allowed);

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const ref = new URL(referer);
      return originAllowed(ref.origin, allowed);
    } catch {
      return false;
    }
  }
  return false;
}

export const ADMIN_ACTION_HEADER_NAME = ADMIN_ACTION_HEADER;