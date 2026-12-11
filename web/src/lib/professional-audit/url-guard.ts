import { isPublicHostname } from "@/lib/site-check/fetch-page";

const MAX_URL_LEN = 2000;

export type UrlGuardResult = { ok: true; normalizedUrl: string; hostname: string } | { ok: false; code: string };

export function normalizeProfessionalAuditUrl(raw: string): UrlGuardResult {
  const trimmed = raw.trim().slice(0, MAX_URL_LEN);
  if (!trimmed) return { ok: false, code: "empty_url" };
  let parsed: URL;
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    parsed = new URL(withScheme);
  } catch {
    return { ok: false, code: "invalid_url" };
  }
  if (!["http:", "https:"].includes(parsed.protocol)) return { ok: false, code: "scheme_not_allowed" };
  if (parsed.username || parsed.password) return { ok: false, code: "credentials_not_allowed" };
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) return { ok: false, code: "missing_host" };
  return {
    ok: true,
    normalizedUrl: parsed.origin + parsed.pathname.replace(/\/$/, "") || parsed.origin,
    hostname,
  };
}

export async function assertProfessionalAuditUrlPublic(hostname: string): Promise<UrlGuardResult> {
  const hostCheck = await isPublicHostname(hostname);
  if (hostCheck !== true) return { ok: false, code: hostCheck };
  return { ok: true, normalizedUrl: "", hostname };
}