import type { VisibilityRow } from "./types";
import { ORGANIC_DEPTH, parseSerpItems, type SerpItem } from "./parse-serp-items";

const API_URL = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";

const LOCATION_CODES: Record<string, number> = {
  IL: 2376,
  US: 2840,
};

async function fetchOneQuery(input: {
  query: string;
  country: string;
  language: string;
  device: "mobile" | "desktop";
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
}): Promise<{ row: VisibilityRow; costUsd: number | null }> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) {
    throw new Error("missing_credentials");
  }

  const locationCode = LOCATION_CODES[input.country.toUpperCase()] ?? LOCATION_CODES.IL;
  const auth = Buffer.from(`${login}:${password}`).toString("base64");

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      {
        keyword: input.query,
        location_code: locationCode,
        language_code: input.language,
        device: input.device,
        depth: ORGANIC_DEPTH,
        os: input.device === "mobile" ? "android" : "windows",
        load_async_ai_overview: true,
      },
    ]),
    signal: AbortSignal.timeout(60_000),
  });

  if (!response.ok) {
    return {
      costUsd: null,
      row: {
        query: input.query,
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified",
        organicDepthChecked: ORGANIC_DEPTH,
        aiCitationUrl: null,
        partialError: `http_${response.status}`,
      },
    };
  }

  const json = (await response.json()) as {
    cost?: number;
    tasks?: Array<{
      status_code?: number;
      cost?: number;
      result?: Array<{ items?: SerpItem[] }>;
    }>;
  };

  const task = json.tasks?.[0];
  const costUsd =
    typeof json.cost === "number"
      ? json.cost
      : typeof task?.cost === "number"
        ? task.cost
        : null;

  if (!task || task.status_code !== 20000) {
    return {
      costUsd,
      row: {
        query: input.query,
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified",
        organicDepthChecked: ORGANIC_DEPTH,
        aiCitationUrl: null,
        partialError: "provider_task_error",
      },
    };
  }

  const items = task.result?.[0]?.items ?? [];
  const parsed = parseSerpItems(items, input.domain, input.homeUrl, input.serviceUrl);

  return {
    costUsd,
    row: {
      query: input.query,
      organicPosition: parsed.position,
      organicUrl: parsed.url,
      organicPageLabel: parsed.pageLabel,
      organicPageNumber: parsed.organicPageNumber,
      aiStatus: parsed.aiStatus,
      organicDepthChecked: parsed.organicCount > 0 ? parsed.organicCount : ORGANIC_DEPTH,
      aiCitationUrl: parsed.aiCitationUrl,
    },
  };
}

export async function fetchDataForSeoVisibility(input: {
  queries: string[];
  country: string;
  language: string;
  device: "mobile" | "desktop";
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
}): Promise<{ rows: VisibilityRow[]; partial: boolean; providerCostUsd: number | null } | null> {
  const results = await Promise.all(
    input.queries.map(async (query): Promise<{ row: VisibilityRow; costUsd: number | null }> => {
      try {
        return await fetchOneQuery({ ...input, query });
      } catch (error) {
        return {
          costUsd: null,
          row: {
            query,
            organicPosition: null,
            organicUrl: null,
            organicPageLabel: null,
            organicPageNumber: null,
            aiStatus: "unverified",
            organicDepthChecked: ORGANIC_DEPTH,
            aiCitationUrl: null,
            partialError: error instanceof Error && error.name === "TimeoutError" ? "provider_timeout" : "provider_error",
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

export { ORGANIC_DEPTH } from "./parse-serp-items";