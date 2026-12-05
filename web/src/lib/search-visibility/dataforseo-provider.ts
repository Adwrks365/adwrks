import type { VisibilityRow } from "./types";
import { fetchDataForSeoOrganicLiveTask } from "./dataforseo-live-task";

export { DATAFORSEO_REQUEST_TIMEOUT_MS } from "./dataforseo-request-options";
export { ORGANIC_DEPTH } from "./parse-serp-items";

export async function fetchDataForSeoVisibility(input: {
  queries: string[];
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
}): Promise<{ rows: VisibilityRow[]; partial: boolean; providerCostUsd: number | null } | null> {
  const results = await Promise.all(
    input.queries.map(async (query) => {
      try {
        const { row, costUsd } = await fetchDataForSeoOrganicLiveTask({ ...input, query });
        return { row, costUsd };
      } catch (error) {
        return {
          costUsd: null,
          row: {
            query,
            organicPosition: null,
            organicUrl: null,
            organicPageLabel: null,
            organicPageNumber: null,
            aiStatus: "unverified" as const,
            organicDepthChecked: 0,
            aiCitationUrl: null,
            partialError:
              error instanceof Error && error.name === "TimeoutError" ? "provider_timeout" : "provider_error",
          },
        };
      }
    }),
  );
  const rows = results.map(({ row }) => row);
  const partial = rows.some((row) => Boolean(row.partialError));
  const costs = results.flatMap(({ costUsd }) => (costUsd === null ? [] : [costUsd]));

  const anyUsable = rows.some((r) => !r.partialError || r.organicPosition != null || r.aiStatus !== "unverified");
  if (!anyUsable) return null;

  return { rows, partial, providerCostUsd: costs.length ? costs.reduce((total, cost) => total + cost, 0) : null };
}