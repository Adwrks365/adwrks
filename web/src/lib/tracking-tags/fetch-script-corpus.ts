import { fetchPublicSameOriginBytes } from "@/lib/site-check/fetch-page";
import { resolveHttpUrl } from "@/lib/site-check/parse-page";
import { siteOrigin } from "@/lib/site-check/url-canonical";
import { TAG_SCRIPT_SCAN } from "./scan-budget";

function scriptFetchPriority(url: string, order: number): number {
  if (/googletagmanager|gtag|google-analytics|googleads|AW-|G-[A-Z0-9]/i.test(url)) return 250 + order;
  if (/\/_next\/static\/.*\/chunks\//i.test(url)) return 180 - order;
  if (/turbopack|webpack-runtime|polyfills|framework/i.test(url)) return -20 + order;
  return 100 - order;
}

export type ScriptCorpusResult = {
  corpus: string;
  fetchesUsed: number;
  corpusBytes: number;
  scriptsFetched: number;
};

/** Same-origin JS referenced from HTML — improves detection on SPAs without executing scripts. */
export async function fetchSameOriginScriptCorpus(
  html: string,
  pageUrl: string,
  budget: { maxFetches: number; fetchesUsed: number; deadlineMs: number },
): Promise<ScriptCorpusResult> {
  const origin = siteOrigin(pageUrl);
  if (!origin) {
    return { corpus: "", fetchesUsed: budget.fetchesUsed, corpusBytes: 0, scriptsFetched: 0 };
  }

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
    .slice(0, TAG_SCRIPT_SCAN.maxScripts)
    .map((c) => c.url);

  const chunks: string[] = [];
  let corpusBytes = 0;
  let fetchesUsed = budget.fetchesUsed;
  let scriptsFetched = 0;

  for (const url of unique) {
    if (fetchesUsed >= budget.maxFetches) break;
    if (Date.now() > budget.deadlineMs) break;
    if (corpusBytes >= TAG_SCRIPT_SCAN.maxCorpusBytes) break;

    const remainingMs = Math.max(500, budget.deadlineMs - Date.now());
    const timeoutMs = Math.min(TAG_SCRIPT_SCAN.perScriptTimeoutMs, remainingMs);
    const res = await fetchPublicSameOriginBytes(url, {
      allowedOrigin: origin,
      maxBytes: TAG_SCRIPT_SCAN.maxBytesPerScript,
      timeoutMs,
    });
    fetchesUsed += 1;
    if (!res.ok) continue;
    scriptsFetched += 1;
    const slice = res.body.slice(0, TAG_SCRIPT_SCAN.maxCorpusBytes - corpusBytes);
    chunks.push(slice);
    corpusBytes += slice.length;
  }

  return { corpus: chunks.join("\n"), fetchesUsed, corpusBytes, scriptsFetched };
}