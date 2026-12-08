import { isGoogleRedirectUrl, resolveSerpUrl } from "./goto-url";
import { ORGANIC_DEPTH, parseSerpItems, type SerpItem } from "./parse-serp-items";
import type { VisibilityRow } from "./types";

export type ScrapingdogOrganicResult = {
  rank?: number;
  link?: string;
  displayed_link?: string;
  title?: string;
};

export type ScrapingdogAiOverview = {
  url?: string;
  scrapingdog_link?: string;
  text_blocks?: Array<{
    snippet?: string;
    links?: Array<{ link?: string; title?: string }>;
  }>;
  references?: Array<{ link?: string; url?: string; title?: string }>;
};

export type ScrapingdogGoogleJson = {
  message?: string;
  organic_results?: ScrapingdogOrganicResult[];
  ai_overview?: ScrapingdogAiOverview | string | null;
  local_results?: unknown[];
  pagination?: { next?: string };
  scrapingdog_pagination?: { next?: string };
};

export function scrapingdogAsyncAiLink(json: ScrapingdogGoogleJson): string | null {
  const ai = json.ai_overview;
  if (!ai || typeof ai !== "object") return null;
  if ((ai.references?.length ?? 0) > 0) return null;
  if (ai.text_blocks?.some((block) => (block.links?.length ?? 0) > 0 || block.snippet)) return null;
  const link = ai.scrapingdog_link?.trim();
  return link || null;
}

function hostFromDisplayedLink(value: string | undefined): string | null {
  if (!value) return null;
  const first = value.split(/[\s›>]/)[0]?.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "") ?? "";
  if (!first.includes(".") || /(^|\.)google\./i.test(first)) return null;
  return first.replace(/^www\./i, "");
}

function urlFromDisplayedLink(value: string | undefined): string | null {
  if (!value) return null;
  const first = value.split(/\s*(?:›|>)\s*/)[0]?.trim() ?? "";
  if (/^https?:\/\//i.test(first)) {
    try {
      const host = new URL(first).hostname;
      if (/(^|\.)google\./i.test(host)) return null;
      return first;
    } catch {
      return null;
    }
  }
  const host = hostFromDisplayedLink(value);
  return host ? `https://${host}/` : null;
}

function destinationUrl(row: ScrapingdogOrganicResult): string | null {
  const link = row.link?.trim();
  if (link) {
    const resolved = resolveSerpUrl(link);
    if (!resolved.unresolved) {
      try {
        const host = new URL(resolved.url).hostname;
        if (!/(^|\.)google\.[a-z.]+$/i.test(host)) return resolved.url;
      } catch {
        /* use the displayed link below */
      }
    }
  }
  const displayed = urlFromDisplayedLink(row.displayed_link);
  if (displayed) return displayed;
  if (link && isGoogleRedirectUrl(link)) return link;
  return null;
}

/** Google returns about 10 organic rows per page. Later pages restart rank at 1. */
export function mergeScrapingdogPages(pages: ScrapingdogGoogleJson[]): ScrapingdogGoogleJson {
  const organic: ScrapingdogOrganicResult[] = [];
  pages.forEach((page, pageIndex) => {
    for (const row of page.organic_results ?? []) {
      const raw = typeof row.rank === "number" && row.rank > 0 ? row.rank : organic.length + 1;
      const rank = pageIndex > 0 && raw <= 10 ? raw + pageIndex * 10 : raw;
      organic.push({ ...row, rank });
    }
  });
  const first = pages[0] ?? {};
  const withOverview = pages.find((page) => page.ai_overview);
  const withLocal = pages.find((page) => (page.local_results?.length ?? 0) > 0);
  return {
    ...first,
    organic_results: organic.slice(0, ORGANIC_DEPTH),
    ai_overview: withOverview?.ai_overview ?? first.ai_overview,
    local_results: withLocal?.local_results ?? first.local_results,
  };
}

export function scrapingdogHasNextPage(json: ScrapingdogGoogleJson): boolean {
  return Boolean(json.scrapingdog_pagination?.next || json.pagination?.next);
}

function organicItems(results: ScrapingdogOrganicResult[]): SerpItem[] {
  return results.slice(0, ORGANIC_DEPTH).flatMap((row, index) => {
    const rank = typeof row.rank === "number" && row.rank > 0 ? row.rank : index + 1;
    const url = destinationUrl(row);
    if (!url || rank > ORGANIC_DEPTH) return [];
    return [{ type: "organic", rank_group: rank, url }];
  });
}

function aiItem(json: ScrapingdogGoogleJson): SerpItem | null {
  const ai = json.ai_overview;
  if (!ai || typeof ai !== "object") return null;
  const references = (ai.text_blocks ?? []).flatMap((block) =>
    (block.links ?? []).flatMap((link) => (link.link?.trim() ? [{ url: link.link.trim(), title: link.title }] : [])),
  );
  for (const reference of ai.references ?? []) {
    const url = reference.link?.trim() || reference.url?.trim();
    if (url) references.push({ url, title: reference.title });
  }
  if (ai.url?.trim()) references.push({ url: ai.url.trim(), title: undefined });
  if (references.length === 0) return null;
  return { type: "ai_overview", references };
}

export function scrapingdogDestinations(
  results: ScrapingdogOrganicResult[] | undefined,
): Array<{ url: string; title?: string }> {
  const found: Array<{ url: string; title?: string }> = [];
  for (const row of results ?? []) {
    const url = destinationUrl(row);
    if (!url || isGoogleRedirectUrl(url)) continue;
    found.push({ url, title: row.title });
  }
  return found;
}

export function visibilityRowFromScrapingdog(input: {
  query: string;
  json: ScrapingdogGoogleJson;
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
}): VisibilityRow {
  const organic = organicItems(input.json.organic_results ?? []);
  const overview = aiItem(input.json);
  const items = overview ? [...organic, overview] : organic;
  const parsed = parseSerpItems(items, input.domain, input.homeUrl, input.serviceUrl);
  const depth = parsed.organicCount;
  const siteMissing = parsed.position == null;
  const partialDepth = siteMissing && depth < ORGANIC_DEPTH;
  const unresolved = siteMissing && parsed.unresolvedOrganic > 0;
  let partialError: string | undefined;
  if (unresolved) partialError = "unresolved_url";
  else if (partialDepth) partialError = "partial_depth";
  else if (scrapingdogAsyncAiLink(input.json)) partialError = "ai_overview_async";

  const localCount = Array.isArray(input.json.local_results) ? input.json.local_results.length : 0;
  const asyncAi = Boolean(scrapingdogAsyncAiLink(input.json));

  return {
    query: input.query,
    organicPosition: parsed.position,
    organicUrl: parsed.url,
    organicPageLabel: parsed.pageLabel,
    organicPageNumber: parsed.organicPageNumber,
    aiStatus: overview ? parsed.aiStatus : asyncAi ? "unverified" : "not_shown",
    organicDepthChecked: depth,
    aiCitationUrl: parsed.aiCitationUrl,
    ...(partialError ? { partialError } : {}),
    ...(unresolved ? { organicUnverified: true, unresolvedOrganic: parsed.unresolvedOrganic } : {}),
    ...(localCount > 0 ? { localPackCount: localCount } : {}),
    providerTrace: {
      taskId: null,
      keyword: input.query,
      locationCode: input.locationCode,
      languageCode: input.language,
      device: input.device,
      checkUrl: null,
      topOrganic: organic.map((row) => {
        const resolved = row.url ? resolveSerpUrl(row.url) : { url: "", unresolved: true };
        let domain = "";
        if (!resolved.unresolved) {
          try {
            domain = new URL(resolved.url).hostname.replace(/^www\./i, "");
          } catch {
            domain = "";
          }
        }
        return {
          rankGroup: row.rank_group ?? 0,
          domain,
          url: resolved.unresolved ? "" : resolved.url,
          ...(resolved.unresolved ? { unresolved: true } : {}),
        };
      }),
      resolveGotoUrls: true,
    },
  };
}
