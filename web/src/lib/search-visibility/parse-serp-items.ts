import type { AiOverviewStatus } from "./types";

export const ORGANIC_DEPTH = 20;

export type SerpItem = {
  type?: string;
  rank_group?: number;
  rank_absolute?: number;
  url?: string;
  domain?: string;
  asynchronous_ai_overview?: boolean;
  references?: Array<{ url?: string; domain?: string; title?: string }>;
  items?: Array<{
    references?: Array<{ url?: string; domain?: string; title?: string }>;
    links?: Array<{ url?: string; domain?: string; title?: string }>;
  }>;
};

export function hostMatchesDomain(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    const target = domain.replace(/^www\./i, "").toLowerCase();
    return host === target || host.endsWith(`.${target}`);
  } catch {
    return false;
  }
}

function collectReferenceUrls(overview: SerpItem): string[] {
  const urls: string[] = [];
  const push = (u?: string) => {
    if (u?.trim()) urls.push(u.trim());
  };
  overview.references?.forEach((r) => push(r.url));
  overview.items?.forEach((el) => {
    el.references?.forEach((r) => push(r.url));
    el.links?.forEach((l) => push(l.url));
  });
  return urls;
}

function organicRank(row: SerpItem): number | null {
  if (typeof row.rank_group === "number" && row.rank_group > 0) return row.rank_group;
  return null;
}

export function countOrganicResultsChecked(items: SerpItem[]): number {
  const organic = items.filter((i) => i.type === "organic" && organicRank(i) != null);
  const withinDepth = organic.filter((row) => (organicRank(row) ?? 99) <= ORGANIC_DEPTH);
  return Math.min(withinDepth.length || organic.length, ORGANIC_DEPTH);
}

export function topOrganicForTrace(items: SerpItem[], limit = ORGANIC_DEPTH): Array<{ rankGroup: number; domain: string; url: string }> {
  return items
    .filter((i) => i.type === "organic" && organicRank(i) != null && i.url)
    .slice(0, limit)
    .map((i) => {
      let domain = i.domain ?? "";
      if (!domain) {
        try {
          domain = new URL(i.url!).hostname;
        } catch {
          /* keep empty */
        }
      }
      return { rankGroup: organicRank(i)!, domain, url: i.url! };
    });
}

export function parseSerpItems(
  items: SerpItem[],
  domain: string,
  homeUrl: string,
  serviceUrl?: string | null,
): {
  position: number | null;
  organicPageNumber: number | null;
  url: string | null;
  pageLabel: string | null;
  organicCount: number;
  aiStatus: AiOverviewStatus;
  aiCitationUrl: string | null;
} {
  const organic = items.filter((i) => i.type === "organic" && organicRank(i) != null);
  const organicCount = countOrganicResultsChecked(items);

  let position: number | null = null;
  let organicPageNumber: number | null = null;
  let url: string | null = null;
  let pageLabel: string | null = null;

  for (const row of organic) {
    const rank = organicRank(row);
    if (!row.url || rank == null || rank > ORGANIC_DEPTH) continue;
    if (!hostMatchesDomain(row.url, domain)) continue;
    position = rank;
    organicPageNumber = Math.max(1, Math.ceil(rank / 10));
    url = row.url;
    const normalizedHit = row.url.replace(/\/$/, "");
    const normalizedHome = homeUrl.replace(/\/$/, "");
    const normalizedService = serviceUrl?.split("?")[0]?.replace(/\/$/, "");
    if (normalizedService && normalizedHit.startsWith(normalizedService)) {
      pageLabel = "service";
    } else if (normalizedHit === normalizedHome) {
      pageLabel = "home";
    } else {
      pageLabel = null;
    }
    break;
  }

  const overview = items.find((i) => i.type === "ai_overview");
  if (!overview) {
    return {
      position,
      organicPageNumber,
      url,
      pageLabel,
      organicCount,
      aiStatus: "not_shown",
      aiCitationUrl: null,
    };
  }

  if (overview.asynchronous_ai_overview === true) {
    return {
      position,
      organicPageNumber,
      url,
      pageLabel,
      organicCount,
      aiStatus: "unverified",
      aiCitationUrl: null,
    };
  }

  const refUrls = collectReferenceUrls(overview);
  if (refUrls.length === 0) {
    return {
      position,
      organicPageNumber,
      url,
      pageLabel,
      organicCount,
      aiStatus: "unverified",
      aiCitationUrl: null,
    };
  }

  const citedUrl = refUrls.find((u) => hostMatchesDomain(u, domain)) ?? null;
  const cited = Boolean(citedUrl);
  return {
    position,
    organicPageNumber,
    url,
    pageLabel,
    organicCount,
    aiStatus: cited ? "shown_site_cited" : "shown_site_not_cited",
    aiCitationUrl: citedUrl,
  };
}