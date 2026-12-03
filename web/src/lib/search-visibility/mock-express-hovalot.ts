import type { AiOverviewStatus, VisibilityRow } from "./types";

const HOME = "https://express-hovalot.co.il/";
const SERVICE = "https://express-hovalot.co.il/הובלות-ירושלים/";
const SMALL = "https://express-hovalot.co.il/הובלות-קטנות/";
const REGRESSION_DEPTH = 19;

/** Demo SERP for Express Hovalot acceptance — env SEARCH_VISIBILITY_DEMO_SCENARIO only. */
export function mockExpressHovalotSerp(input: {
  queries: string[];
  partialIndex?: number;
}): { rows: VisibilityRow[]; partial: boolean } {
  let partial = false;
  const rows: VisibilityRow[] = input.queries.slice(0, 3).map((query, index) => {
    if (input.partialIndex === index) {
      partial = true;
      return {
        query,
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified" as AiOverviewStatus,
        organicDepthChecked: 20,
        aiCitationUrl: null,
        partialError: "demo_partial",
      };
    }
    const position = index === 0 ? 7 : index === 2 ? 4 : 11;
    const url = index === 0 ? HOME : index === 2 ? SMALL : SERVICE;
    const ai: AiOverviewStatus = index === 0 ? "shown_site_cited" : index === 2 ? "not_shown" : "shown_site_not_cited";
    return {
      query,
      organicPosition: position,
      organicUrl: url,
      organicPageLabel: index === 0 ? "home" : null,
      organicPageNumber: Math.max(1, Math.ceil(position / 10)),
      aiStatus: ai,
      organicDepthChecked: 20,
      aiCitationUrl: ai === "shown_site_cited" ? HOME : null,
    };
  });
  return { rows, partial };
}

/**
 * Live report 2.12.2026 16:35 — site absent from all organic results received,
 * one overview shown without citing the site, one not shown, one unverified.
 */
export function mockExpressLiveSerp(input: { queries: string[] }): { rows: VisibilityRow[]; partial: boolean } {
  const statuses: AiOverviewStatus[] = ["shown_site_not_cited", "not_shown", "unverified"];
  const depths = [REGRESSION_DEPTH, 20, 20];
  const rows: VisibilityRow[] = input.queries.slice(0, 3).map((query, index) => ({
    query,
    organicPosition: null,
    organicUrl: null,
    organicPageLabel: null,
    organicPageNumber: null,
    aiStatus: statuses[index] ?? "unverified",
    organicDepthChecked: depths[index] ?? 20,
    aiCitationUrl: null,
    providerTrace: {
      taskId: `demo-${index + 1}`,
      keyword: query,
      locationCode: 1007978,
      languageCode: "he",
      device: "mobile",
      checkUrl: null,
      topOrganic: [
        { rankGroup: 1, domain: "www.example-movers.co.il", url: "https://www.example-movers.co.il/" },
        { rankGroup: 2, domain: "www.directory.co.il", url: "https://www.directory.co.il/movers-jerusalem" },
      ],
    },
  }));
  return { rows, partial: false };
}

/** Production regression fixture — site absent in organic, mixed AI overview states. */
export function mockExpressRegressionSerp(input: { queries: string[] }): {
  rows: VisibilityRow[];
  partial: boolean;
} {
  const statuses: AiOverviewStatus[] = ["not_shown", "unverified", "not_shown"];
  const rows: VisibilityRow[] = input.queries.slice(0, 3).map((query, index) => ({
    query,
    organicPosition: null,
    organicUrl: null,
    organicPageLabel: null,
    organicPageNumber: null,
    aiStatus: statuses[index] ?? "unverified",
    organicDepthChecked: REGRESSION_DEPTH,
    aiCitationUrl: null,
  }));
  return { rows, partial: false };
}