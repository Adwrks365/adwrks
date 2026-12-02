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