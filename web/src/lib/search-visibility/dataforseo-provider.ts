import type { ProviderTrace, VisibilityRow } from "./types";
import {
  countPoisonedCorrections,
  ORGANIC_DEPTH,
  parseSerpItems,
  topOrganicForTrace,
  type SerpItem,
} from "./parse-serp-items";
import {
  DATAFORSEO_REQUEST_TIMEOUT_MS,
  dataforSeoOrganicTaskBase,
  dataforSeoResolveGotoUrls,
  dataforSeoResolvePoisonedResults,
} from "./dataforseo-request-options";

export { DATAFORSEO_REQUEST_TIMEOUT_MS } from "./dataforseo-request-options";

const API_URL = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";

async function fetchOneQuery(input: {
  query: string;
  locationCode: number;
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

  const auth = Buffer.from(`${login}:${password}`).toString("base64");
  const resolvePoisoned = dataforSeoResolvePoisonedResults();
  const traceFlags = {
    resolveGotoUrls: dataforSeoResolveGotoUrls(),
    resolvePoisonedResults: resolvePoisoned,
  };

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      dataforSeoOrganicTaskBase({
        keyword: input.query,
        location_code: input.locationCode,
        language_code: input.language,
        device: input.device,
        depth: ORGANIC_DEPTH,
        load_async_ai_overview: true,
      }),
    ]),
    signal: AbortSignal.timeout(DATAFORSEO_REQUEST_TIMEOUT_MS),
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
      id?: string;
      status_code?: number;
      status_message?: string;
      cost?: number;
      result?: Array<{
        keyword?: string;
        location_code?: number;
        language_code?: string;
        check_url?: string;
        items?: SerpItem[];
      }>;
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
        providerTrace: {
          taskId: task?.id ?? null,
          keyword: input.query,
          locationCode: input.locationCode,
          languageCode: input.language,
          device: input.device,
          checkUrl: null,
          topOrganic: [],
          ...traceFlags,
          taskStatusCode: task?.status_code,
          taskStatusMessage: task?.status_message,
        },
      },
    };
  }

  const result = task.result?.[0];
  const items = result?.items ?? [];
  const poisonedCorrectedCount = countPoisonedCorrections(items);
  const parsed = parseSerpItems(items, input.domain, input.homeUrl, input.serviceUrl);
  const providerTrace: ProviderTrace = {
    taskId: task.id ?? null,
    keyword: result?.keyword ?? input.query,
    locationCode: result?.location_code ?? input.locationCode,
    languageCode: result?.language_code ?? input.language,
    device: input.device,
    checkUrl: result?.check_url ?? null,
    topOrganic: topOrganicForTrace(items),
    ...traceFlags,
    taskStatusCode: task.status_code,
    taskStatusMessage: task.status_message,
    poisonedCorrectedCount,
  };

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
      ...(parsed.position == null && parsed.unresolvedOrganic > 0
        ? { organicUnverified: true, unresolvedOrganic: parsed.unresolvedOrganic }
        : {}),
      providerTrace,
    },
  };
}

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