import { isPublicHostname } from "@/lib/site-check/fetch-page";
import { resolveHttpUrl } from "@/lib/site-check/parse-page";
import { siteOrigin } from "@/lib/site-check/url-canonical";
import { normalizePageSpeedTargetUrl, shouldSkipPublicDnsPinning } from "@/lib/pagespeed/validate-url";

/** Same-origin bundles (e.g. Next.js client chunks) often hold deferred gtag config. */
const MAX_SCRIPTS = 6;
const MAX_SCRIPT_BYTES = 220_000;

function scriptFetchPriority(url: string, order: number): number {
  if (/turbopack|webpack-runtime|polyfills|framework/i.test(url)) return -20 + order;
  return 100 - order;
}

/** Same-origin JS referenced from HTML — improves detection on SPAs without executing scripts. */
export async function fetchSameOriginScriptCorpus(
  html: string,
  pageUrl: string,
  budget: { maxFetches: number; fetchesUsed: number },
): Promise<{ corpus: string; fetchesUsed: number }> {
  const origin = siteOrigin(pageUrl);
  if (!origin) return { corpus: "", fetchesUsed: budget.fetchesUsed };

  const srcs = [
    ...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi),
    ...html.matchAll(/<link[^>]+href=["']([^"']+\.js[^"']*)["']/gi),
  ]
    .map((m) => m[1]?.trim())
    .filter(Boolean) as string[];

  const candidates: { url: string; order: number }[] = [];
  let order = 0;
  for (const src of srcs) {
    const resolved = resolveHttpUrl(src, pageUrl);
    if (!resolved || !resolved.startsWith(origin)) continue;
    if (!/\.m?js(\?|$)/i.test(resolved)) continue;
    if (candidates.some((c) => c.url === resolved)) continue;
    candidates.push({ url: resolved, order });
    order += 1;
  }
  const unique = candidates
    .sort((a, b) => scriptFetchPriority(b.url, b.order) - scriptFetchPriority(a.url, a.order))
    .slice(0, MAX_SCRIPTS)
    .map((c) => c.url);

  const chunks: string[] = [];
  let fetchesUsed = budget.fetchesUsed;
  for (const url of unique) {
    if (fetchesUsed >= budget.maxFetches) break;
    const body = await fetchSameOriginScriptBody(url);
    fetchesUsed += 1;
    if (!body) continue;
    chunks.push(body);
  }

  return { corpus: chunks.join("\n"), fetchesUsed };
}

async function fetchSameOriginScriptBody(rawUrl: string): Promise<string | null> {
  const normalized = normalizePageSpeedTargetUrl(rawUrl);
  if (!normalized) return null;
  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch {
    return null;
  }
  if (!shouldSkipPublicDnsPinning(parsed)) {
    const hostCheck = await isPublicHostname(parsed.hostname);
    if (hostCheck !== true) return null;
  }
  try {
    const res = await fetch(normalized, {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Accept: "application/javascript,text/javascript,*/*;q=0.8",
        "User-Agent": "Mozilla/5.0 (compatible; AdwrksSiteCheck/1.0; +https://adwrks.co.il/)",
      },
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (!text.trim()) return null;
    return text.slice(0, MAX_SCRIPT_BYTES);
  } catch {
    return null;
  }
}