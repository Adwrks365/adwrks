import { SITE } from "@/lib/site";

/** Exact trusted origins for admin CSRF and password-recovery redirects (no Host-header trust). */
export function buildAdminTrustedOrigins(): Set<string> {
  const siteUrl = SITE.domain.startsWith("http") ? SITE.domain : `https://${SITE.domain}`;
  const siteHost = new URL(siteUrl).hostname;
  const allowed = new Set([new URL(siteUrl).origin, `https://www.${siteHost}`]);

  for (const key of ["VERCEL_URL", "VERCEL_BRANCH_URL", "NEXT_PUBLIC_VERCEL_URL"] as const) {
    const raw = process.env[key]?.trim();
    if (raw) addOriginFromHostOrUrl(allowed, raw);
  }

  const extra =
    process.env.AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS?.trim() ||
    process.env.AGENCY_ADMIN_RECOVERY_ALLOWED_ORIGINS?.trim();
  if (extra) {
    for (const part of extra.split(",")) {
      addOriginFromHostOrUrl(allowed, part);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    allowed.add("http://localhost:3000");
    allowed.add("http://127.0.0.1:3000");
    allowed.add("http://127.0.0.1:3011");
  }

  return allowed;
}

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

export function isAdminTrustedOrigin(origin: string): boolean {
  try {
    return buildAdminTrustedOrigins().has(new URL(origin).origin);
  } catch {
    return false;
  }
}