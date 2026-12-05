/**
 * DataForSEO Google Organic Live — request flags and timeouts.
 *
 * With `resolve_goto_urls` and `resolve_poisoned_results`, turnaround can reach ~260s per task (per DataForSEO).
 * Parallel queries share the route `maxDuration` (300s).
 */
export const DATAFORSEO_REQUEST_TIMEOUT_MS = 240_000;

export function dataforSeoResolveGotoUrls(): boolean {
  return true;
}

/** Off unless `DATAFORSEO_RESOLVE_POISONED_RESULTS` is `1` / `true` / `yes`. */
export function dataforSeoResolvePoisonedResults(): boolean {
  const v = process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

/** Optional search engine domain (e.g. google.co.il). Omit to let DataForSEO choose per location/language. */
export function dataforSeoSeDomain(): string | undefined {
  const v = process.env.DATAFORSEO_SE_DOMAIN?.trim();
  return v || undefined;
}

/** Build a live/advanced organic task payload shared by visibility and profile search. */
export function dataforSeoOrganicTaskBase(input: {
  keyword: string;
  location_code: number;
  language_code: string;
  device: "mobile" | "desktop";
  depth: number;
  load_async_ai_overview?: boolean;
}): Record<string, unknown> {
  return {
    ...input,
    os: input.device === "mobile" ? "android" : "windows",
    load_async_ai_overview: input.load_async_ai_overview ?? false,
    ...(dataforSeoResolveGotoUrls() ? { resolve_goto_urls: true } : {}),
    ...(dataforSeoResolvePoisonedResults() ? { resolve_poisoned_results: true } : {}),
    ...(dataforSeoSeDomain() ? { se_domain: dataforSeoSeDomain() } : {}),
  };
}