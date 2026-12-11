import type { AiOverviewStatus } from "./types";
import { resolveSerpUrl } from "./goto-url";

export const ORGANIC_DEPTH = 20;

export type SerpItem = {
  type?: string;
  rank_group?: number;
  rank_absolute?: number;
  url?: string;
  domain?: string;
  /** When `resolve_poisoned_results` is on, corrected listings include `from_web`. */
  checks?: string[];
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

/** Host to match against the checked domain, or null when the destination cannot be identified. */
export function serpResultHost(item: { url?: string; domain?: string }): string | null {
  if (item.url) {
    const resolved = resolveSerpUrl(item.url);
    if (!resolved.unresolved) {
      try {
        return new URL(resolved.url).hostname.replace(/^www\./i, "").toLowerCase();
      } catch {
        /* fall through to domain */
      }
    }
  }
  const d = item.domain?.trim().replace(/^www\./i, "").toLowerCase();
  if (d && !/(^|\.)google\.[a-z.]+$/i.test(d)) return d;
  return null;
}

function hostIs(host: string, domain: string): boolean {
  const target = domain.replace(/^www\./i, "").toLowerCase();
  return host === target || host.endsWith(`.${target}`);
}

function collectReferences(overview: SerpItem): Array<{ url?: string; domain?: string }> {
  const refs: Array<{ url?: string; domain?: string }> = [];
  const push = (r?: { url?: string; domain?: string }) => {
    if (r && (r.url?.trim() || r.domain?.trim())) refs.push(r);
  };
  overview.references?.forEach(push);
  overview.items?.forEach((el) => {
    el.references?.forEach(push);
    el.links?.forEach(push);
  });
  return refs;
}

function organicRank(row: SerpItem): number | null {
  if (typeof row.rank_group === "number" && row.rank_group > 0) return row.rank_group;
  return null;
}

export function countOrganicResultsChecked(items: SerpItem[], maxOrganicDepth: number = ORGANIC_DEPTH): number {
  const organic = items.filter((i) => i.type === "organic" && organicRank(i) != null);
  const withinDepth = organic.filter((row) => (organicRank(row) ?? 99) <= maxOrganicDepth);
  if (withinDepth.length === 0) return 0;
  return Math.min(withinDepth.length, maxOrganicDepth);
}

/** Depth to store on a visibility row — never substitute requested depth when nothing was returned. */
export function organicDepthCheckedFromItems(items: SerpItem[], maxOrganicDepth: number = ORGANIC_DEPTH): number {
  return countOrganicResultsChecked(items, maxOrganicDepth);
}

export function serpItemRestoredFromWeb(item: SerpItem): boolean {
  return Array.isArray(item.checks) && item.checks.includes("from_web");
}

export function countPoisonedCorrections(items: SerpItem[]): number {
  return items.filter((i) => i.type === "organic" && serpItemRestoredFromWeb(i)).length;
}

export function topOrganicForTrace(
  items: SerpItem[],
  limit = ORGANIC_DEPTH,
): Array<{ rankGroup: number; domain: string; url: string; unresolved?: boolean; fromWeb?: boolean }> {
  return items
    .filter((i) => i.type === "organic" && organicRank(i) != null && (i.url || i.domain))
    .slice(0, limit)
    .map((i) => {
      const resolved = i.url ? resolveSerpUrl(i.url) : { url: "", unresolved: true };
      const host = serpResultHost(i);
      const fromWeb = serpItemRestoredFromWeb(i);
      return {
        rankGroup: organicRank(i)!,
        domain: host ?? i.domain ?? "",
        url: resolved.url,
        ...(host == null ? { unresolved: true } : {}),
        ...(fromWeb ? { fromWeb: true } : {}),
      };
    });
}

export type ParsedSerp = {
  position: number | null;
  organicPageNumber: number | null;
  url: string | null;
  pageLabel: string | null;
  organicCount: number;
  /** Organic results within depth whose destination could not be identified. */
  unresolvedOrganic: number;
  aiStatus: AiOverviewStatus;
  aiCitationUrl: string | null;
};

export function parseSerpItems(
  items: SerpItem[],
  domain: string,
  homeUrl: string,
  serviceUrl?: string | null,
  maxOrganicDepth: number = ORGANIC_DEPTH,
): ParsedSerp {
  const organic = items.filter((i) => i.type === "organic" && organicRank(i) != null);
  const organicCount = countOrganicResultsChecked(items, maxOrganicDepth);

  let position: number | null = null;
  let organicPageNumber: number | null = null;
  let url: string | null = null;
  let pageLabel: string | null = null;
  let unresolvedOrganic = 0;

  for (const row of organic) {
    const rank = organicRank(row);
    if (rank == null || rank > maxOrganicDepth) continue;
    const host = serpResultHost(row);
    if (host == null) {
      unresolvedOrganic += 1;
      continue;
    }
    if (position != null || !hostIs(host, domain)) continue;
    position = rank;
    organicPageNumber = Math.max(1, Math.ceil(rank / 10));
    const resolved = row.url ? resolveSerpUrl(row.url) : null;
    url = resolved && !resolved.unresolved ? resolved.url : row.url ?? `https://${host}/`;
    const normalizedHit = url.replace(/\/$/, "");
    const normalizedHome = homeUrl.replace(/\/$/, "");
    const normalizedService = serviceUrl?.split("?")[0]?.replace(/\/$/, "");
    if (normalizedService && normalizedHit.startsWith(normalizedService)) {
      pageLabel = "service";
    } else if (normalizedHit === normalizedHome) {
      pageLabel = "home";
    } else {
      pageLabel = null;
    }
  }

  const base = { position, organicPageNumber, url, pageLabel, organicCount, unresolvedOrganic };
  const overview = items.find((i) => i.type === "ai_overview");
  if (!overview) return { ...base, aiStatus: "not_shown", aiCitationUrl: null };

  const refs = collectReferences(overview);
  if (refs.length === 0) {
    return { ...base, aiStatus: "unverified", aiCitationUrl: null };
  }

  const cited = refs.find((r) => {
    const host = serpResultHost(r);
    return host != null && hostIs(host, domain);
  });
  if (cited) {
    const resolved = cited.url ? resolveSerpUrl(cited.url) : null;
    return {
      ...base,
      aiStatus: "shown_site_cited",
      aiCitationUrl: resolved && !resolved.unresolved ? resolved.url : cited.url ?? null,
    };
  }
  const anyUnresolved = refs.some((r) => serpResultHost(r) == null);
  return { ...base, aiStatus: anyUnresolved ? "unverified" : "shown_site_not_cited", aiCitationUrl: null };
}
