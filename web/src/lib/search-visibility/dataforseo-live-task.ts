import type { ProviderTrace, VisibilityRow } from "./types";
import {
  countPoisonedCorrections,
  ORGANIC_DEPTH,
  organicDepthCheckedFromItems,
  parseSerpItems,
  topOrganicForTrace,
  type SerpItem,
} from "./parse-serp-items";
import {
  DATAFORSEO_REQUEST_TIMEOUT_MS,
  dataforSeoOrganicTaskBase,
  dataforSeoResolveGotoUrls,
  dataforSeoResolvePoisonedResults,
  dataforSeoSeDomain,
} from "./dataforseo-request-options";
import { withDataForSeoPaidApiCall } from "./visibility-dataforseo-gate";

const API_URL = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";

export type DataForSeoLiveTaskOptions = {
  /** When set, overrides `DATAFORSEO_RESOLVE_POISONED_RESULTS` for this task (diagnostics). */
  resolvePoisonedResults?: boolean;
  /** When set, overrides `DATAFORSEO_SE_DOMAIN` for this task. */
  seDomain?: string | null;
  loadAsyncAiOverview?: boolean;
};

function buildTaskPayload(
  input: {
    query: string;
    locationCode: number;
    language: string;
    device: "mobile" | "desktop";
    depth?: number;
  },
  options?: DataForSeoLiveTaskOptions,
): Record<string, unknown> {
  const resolvePoisoned =
    options?.resolvePoisonedResults ?? dataforSeoResolvePoisonedResults();
  const depth = input.depth ?? ORGANIC_DEPTH;
  const base = dataforSeoOrganicTaskBase({
    keyword: input.query,
    location_code: input.locationCode,
    language_code: input.language,
    device: input.device,
    depth,
    load_async_ai_overview: options?.loadAsyncAiOverview ?? true,
  });
  const { resolve_poisoned_results: _drop, se_domain: _dropSe, ...rest } = base;
  const seDomain =
    options?.seDomain !== undefined && options?.seDomain !== null
      ? options.seDomain
      : dataforSeoSeDomain();
  return {
    ...rest,
    ...(dataforSeoResolveGotoUrls() ? { resolve_goto_urls: true } : {}),
    ...(resolvePoisoned ? { resolve_poisoned_results: true } : {}),
    ...(seDomain ? { se_domain: seDomain } : {}),
  };
}

export type DataForSeoLiveTaskResult = {
  row: VisibilityRow;
  costUsd: number | null;
  seDomainReturned: string | null;
  checkUrl: string | null;
  taskId: string | null;
  taskStatusCode: number | null;
  serpTypeCounts?: { paid: number; maps: number };
  serpItems?: SerpItem[];
};

function partialTaskResult(
  input: { query: string; locationCode: number; language: string; device: "mobile" | "desktop" },
  partialError: string,
): DataForSeoLiveTaskResult {
  return {
    costUsd: null,
    checkUrl: null,
    seDomainReturned: null,
    taskId: null,
    taskStatusCode: null,
    row: {
      query: input.query,
      organicPosition: null,
      organicUrl: null,
      organicPageLabel: null,
      organicPageNumber: null,
      aiStatus: "unverified",
      organicDepthChecked: 0,
      aiCitationUrl: null,
      partialError,
    },
  };
}

export async function fetchDataForSeoOrganicLiveTaskUnchecked(input: {
  query: string;
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
  depth?: number;
  options?: DataForSeoLiveTaskOptions;
}): Promise<DataForSeoLiveTaskResult> {
  const requestDepth = input.depth ?? ORGANIC_DEPTH;
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) {
    throw new Error("missing_credentials");
  }

  const auth = Buffer.from(`${login}:${password}`).toString("base64");
  const resolvePoisoned =
    input.options?.resolvePoisonedResults ?? dataforSeoResolvePoisonedResults();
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
      buildTaskPayload(
        {
          query: input.query,
          locationCode: input.locationCode,
          language: input.language,
          device: input.device,
          depth: requestDepth,
        },
        input.options,
      ),
    ]),
    signal: AbortSignal.timeout(DATAFORSEO_REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    return {
      costUsd: null,
      checkUrl: null,
      seDomainReturned: null,
      taskId: null,
      taskStatusCode: null,
      row: {
        query: input.query,
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified",
        organicDepthChecked: 0,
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
        se_domain?: string;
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
      checkUrl: null,
      seDomainReturned: null,
      taskId: task?.id ?? null,
      taskStatusCode: task?.status_code ?? null,
      row: {
        query: input.query,
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified",
        organicDepthChecked: 0,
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
  const parsed = parseSerpItems(items, input.domain, input.homeUrl, input.serviceUrl, requestDepth);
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

  const serpTypeCounts = (() => {
    let paid = 0;
    let maps = 0;
    for (const item of items) {
      const t = (item.type ?? "").toLowerCase();
      if (t === "paid" || t === "ads" || t === "ad") paid += 1;
      if (t === "maps" || t === "map" || t === "local_pack") maps += 1;
    }
    return { paid, maps };
  })();

  return {
    costUsd,
    checkUrl: result?.check_url ?? null,
    seDomainReturned: result?.se_domain ?? null,
    taskId: task.id ?? null,
    taskStatusCode: task.status_code,
    serpTypeCounts,
    serpItems: items,
    row: {
      query: input.query,
      organicPosition: parsed.position,
      organicUrl: parsed.url,
      organicPageLabel: parsed.pageLabel,
      organicPageNumber: parsed.organicPageNumber,
      aiStatus: parsed.aiStatus,
      organicDepthChecked: organicDepthCheckedFromItems(items, requestDepth),
      aiCitationUrl: parsed.aiCitationUrl,
      ...(parsed.position == null && parsed.unresolvedOrganic > 0
        ? { organicUnverified: true, unresolvedOrganic: parsed.unresolvedOrganic }
        : {}),
      providerTrace,
    },
  };
}

export async function fetchDataForSeoOrganicLiveTask(input: {
  query: string;
  locationCode: number;
  language: string;
  device: "mobile" | "desktop";
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
  options?: DataForSeoLiveTaskOptions;
}): Promise<DataForSeoLiveTaskResult> {
  const loadAsyncAiOverview = input.options?.loadAsyncAiOverview ?? true;
  const resolvePoisonedResults = input.options?.resolvePoisonedResults ?? dataforSeoResolvePoisonedResults();
  const gated = await withDataForSeoPaidApiCall({
    cacheKeyParts: {
      q: input.query,
      loc: String(input.locationCode),
      lang: input.language,
      device: input.device,
      domain: input.domain,
      home: input.homeUrl,
      svc: input.serviceUrl ?? "",
      ai: loadAsyncAiOverview ? "1" : "0",
      poison: resolvePoisonedResults ? "1" : "0",
    },
    depth: ORGANIC_DEPTH,
    loadAsyncAiOverview,
    resolvePoisonedResults,
    provider: "dataforseo",
    kind: "organic_live_advanced",
    parseCached: (payload) => {
      if (!payload || typeof payload !== "object") return null;
      const candidate = payload as DataForSeoLiveTaskResult;
      return candidate.row ? candidate : null;
    },
    execute: async () => {
      const value = await fetchDataForSeoOrganicLiveTaskUnchecked(input);
      return {
        value,
        taskId: value.taskId,
        costUsd: value.costUsd,
        cachePayload: value,
        chargeUncertain: value.costUsd == null && value.taskId != null,
      };
    },
  });

  if (gated.ok) return gated.value;
  if (gated.reason === "in_flight") {
    return partialTaskResult(input, "provider_in_flight");
  }
  if (gated.reason === "full_check_not_reserved" || gated.reason === "budget_blocked") {
    return partialTaskResult(input, "budget_blocked");
  }
  return partialTaskResult(input, "provider_error");
}

export function countFromWebInItems(items: SerpItem[]): { organicRows: number; fromWeb: number } {
  const organic = items.filter((i) => i.type === "organic");
  let fromWeb = 0;
  for (const o of organic) {
    if (Array.isArray(o.checks) && o.checks.includes("from_web")) fromWeb += 1;
  }
  return { organicRows: organic.length, fromWeb };
}