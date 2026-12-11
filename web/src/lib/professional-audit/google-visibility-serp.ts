import type { SerpItem } from "@/lib/search-visibility/parse-serp-items";
import { serpResultHost } from "@/lib/search-visibility/parse-serp-items";
import type { AiOverviewStatus } from "@/lib/search-visibility/types";

export type SerpLeaderRow = {
  kind: "organic" | "paid" | "maps" | "local_pack" | "other";
  position: number | null;
  domain: string;
  url: string | null;
  title: string | null;
};

export function classifySerpItemType(type: string | undefined): SerpLeaderRow["kind"] {
  const t = (type ?? "").toLowerCase();
  if (t === "organic") return "organic";
  if (t === "paid" || t === "ads" || t === "ad") return "paid";
  if (t === "maps" || t === "map") return "maps";
  if (t === "local_pack" || t === "local_services") return "local_pack";
  return "other";
}

export function extractSerpLeaders(
  items: SerpItem[],
  maxDepth: number,
  excludeDomain: string,
  limit = 5,
): SerpLeaderRow[] {
  const leaders: SerpLeaderRow[] = [];
  for (const item of items) {
    const kind = classifySerpItemType(item.type);
    if (kind !== "organic") continue;
    const rank = typeof item.rank_group === "number" && item.rank_group > 0 ? item.rank_group : null;
    if (rank == null || rank > maxDepth) continue;
    const host = serpResultHost(item);
    if (!host) continue;
    const target = excludeDomain.replace(/^www\./i, "").toLowerCase();
    if (host === target || host.endsWith(`.${target}`)) continue;
    leaders.push({
      kind: "organic",
      position: rank,
      domain: host,
      url: item.url ?? null,
      title: null,
    });
    if (leaders.length >= limit) break;
  }
  return leaders;
}

export type GoogleVisibilityPhraseRow = {
  query: string;
  device: "mobile" | "desktop";
  organicPosition: number | null;
  organicUrl: string | null;
  organicPageNumber: number | null;
  organicDepthChecked: number;
  organicDepthRequested: number;
  notFoundInRange: boolean;
  aiStatus: AiOverviewStatus;
  aiCitationUrl: string | null;
  partialError: string | null;
  topCompetitors: SerpLeaderRow[];
  paidResultsSeen: number;
  mapsResultsSeen: number;
  checkedAt: string;
  dataCollectedAt?: string;
  fromCache?: boolean;
};

export function summarizeGoogleVisibilityKpis(rows: GoogleVisibilityPhraseRow[]) {
  const tested = rows.length;
  const found = rows.filter((r) => r.organicPosition != null).length;
  const top10 = rows.filter((r) => r.organicPosition != null && r.organicPosition <= 10).length;
  const notInRange = rows.filter((r) => r.notFoundInRange).length;
  return { tested, found, top10, notInRange };
}