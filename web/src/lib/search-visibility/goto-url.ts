/**
 * Google SERPs sometimes return redirect links (google.com/goto, /url, /aclk) instead of the
 * destination. DataForSEO resolves most of them with `resolve_goto_urls: true`; anything that is
 * still a redirect must not be matched against (or excluded from) the checked domain.
 */

const REDIRECT_PATH = /^\/(?:goto|url|aclk|interstitial)(?:\/|$)/i;
const TARGET_PARAMS = ["url", "q", "adurl", "u"] as const;

function isGoogleHost(host: string): boolean {
  return /(^|\.)google\.[a-z.]+$/i.test(host);
}

export function isGoogleRedirectUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return isGoogleHost(u.hostname) && REDIRECT_PATH.test(u.pathname);
  } catch {
    return false;
  }
}

export type ResolvedSerpUrl = { url: string; unresolved: boolean };

/** Destination URL when it can be read from the redirect itself; otherwise flagged unresolved. */
export function resolveSerpUrl(url: string): ResolvedSerpUrl {
  if (!isGoogleRedirectUrl(url)) return { url, unresolved: false };
  try {
    const u = new URL(url);
    for (const key of TARGET_PARAMS) {
      const target = u.searchParams.get(key);
      if (target && /^https?:\/\//i.test(target)) {
        const nested = resolveSerpUrl(target);
        if (!nested.unresolved) return nested;
      }
    }
  } catch {
    /* fall through */
  }
  return { url, unresolved: true };
}
