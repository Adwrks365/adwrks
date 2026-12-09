import { SITE } from "@/lib/site";

const ADMIN_ACTION_HEADER = "x-adwrks-admin-action";

function addOriginFromHostOrUrl(allowed: Set<string>, raw: string): void {
  const trimmed = raw.trim();
  if (!trimmed) return;
  try {
    const withScheme = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    allowed.add(new URL(withScheme).origin);
  } catch {
    /* ignore invalid env */
  }
}

function buildAllowedOrigins(): Set<string> {
  const siteUrl = SITE.domain.startsWith("http") ? SITE.domain : `https://${SITE.domain}`;
  const siteHost = new URL(siteUrl).hostname;
  const allowed = new Set([new URL(siteUrl).origin, `https://www.${siteHost}`]);

  for (const key of ["VERCEL_URL", "VERCEL_BRANCH_URL", "NEXT_PUBLIC_VERCEL_URL"] as const) {
    const raw = process.env[key]?.trim();
    if (raw) addOriginFromHostOrUrl(allowed, raw);
  }

  const extra = process.env.AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS?.trim();
  if (extra) {
    for (const part of extra.split(",")) {
      addOriginFromHostOrUrl(allowed, part);
    }
  }
  return allowed;
}

function originAllowed(origin: string, allowed: Set<string>): boolean {
  try {
    const u = new URL(origin);
    return allowed.has(u.origin);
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