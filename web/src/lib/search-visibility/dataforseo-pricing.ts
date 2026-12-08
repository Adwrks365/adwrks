import { dataforSeoResolvePoisonedResults } from "./dataforseo-request-options";
import { usdToMicros } from "./money-micros";

/** Live organic base price per first SERP page (10 results). Source: DataForSEO pricing Sep 2025. */
export const DATAFORSEO_LIVE_BASE_USD = 0.002;

/** Additional SERP pages in the same Live task (25% off base). */
export const DATAFORSEO_LIVE_EXTRA_PAGE_USD = 0.0015;

/** Each paid multiplier adds one Live base price (async AI, poisoned correction, etc.). */
export const DATAFORSEO_LIVE_ADDON_BASE_USD = 0.002;

function serpPagesForDepth(depth: number): number {
  return Math.max(1, Math.ceil(Math.max(10, depth) / 10));
}

/** Estimated Live task cost from official page-based pricing (no paid API call). */
export function estimateDataForSeoLiveOrganicTaskUsd(input: {
  depth: number;
  loadAsyncAiOverview: boolean;
  resolvePoisonedResults?: boolean;
}): number {
  const pages = serpPagesForDepth(input.depth);
  let total = DATAFORSEO_LIVE_BASE_USD + Math.max(0, pages - 1) * DATAFORSEO_LIVE_EXTRA_PAGE_USD;
  const poisoned = input.resolvePoisonedResults ?? dataforSeoResolvePoisonedResults();
  if (input.loadAsyncAiOverview) total += DATAFORSEO_LIVE_ADDON_BASE_USD;
  if (poisoned) total += DATAFORSEO_LIVE_ADDON_BASE_USD;
  return Number(total.toFixed(6));
}

export function estimateDataForSeoLiveOrganicTaskMicros(input: Parameters<typeof estimateDataForSeoLiveOrganicTaskUsd>[0]): number {
  return usdToMicros(estimateDataForSeoLiveOrganicTaskUsd(input));
}

/** Typical free visibility check (async AI on organic; poisoned only if env enables it). */
export function estimateDataForSeoFreeVisibilityCheckMicros(input?: {
  googlePhraseCount?: number;
  organicDepth?: number;
  profileDepth?: number;
  includePublicProfiles?: boolean;
}): number {
  const phrases = Math.min(3, Math.max(1, input?.googlePhraseCount ?? 3));
  const organicDepth = input?.organicDepth ?? 20;
  const profileDepth = input?.profileDepth ?? 10;
  const googlePerQuery = estimateDataForSeoLiveOrganicTaskMicros({
    depth: organicDepth,
    loadAsyncAiOverview: true,
  });
  const profilePerQuery = estimateDataForSeoLiveOrganicTaskMicros({
    depth: profileDepth,
    loadAsyncAiOverview: false,
  });
  const profiles = input?.includePublicProfiles === false ? 0 : 2;
  return phrases * googlePerQuery + profiles * profilePerQuery;
}

/**
 * Conservative max for full-check reservation: depth caps, async AI, poisoned correction on every Live task.
 * Aligns with DATAFORSEO_COST_MAP.md (~$0.031 DFS).
 */
export function estimateDataForSeoFreeVisibilityCheckMaxMicros(input?: {
  googlePhraseCount?: number;
  organicDepth?: number;
  profileDepth?: number;
  includePublicProfiles?: boolean;
}): number {
  const phrases = Math.min(3, Math.max(1, input?.googlePhraseCount ?? 3));
  const organicDepth = input?.organicDepth ?? 20;
  const profileDepth = input?.profileDepth ?? 10;
  const googlePerQuery = estimateDataForSeoLiveOrganicTaskMicros({
    depth: organicDepth,
    loadAsyncAiOverview: true,
    resolvePoisonedResults: true,
  });
  const profilePerQuery = estimateDataForSeoLiveOrganicTaskMicros({
    depth: profileDepth,
    loadAsyncAiOverview: false,
    resolvePoisonedResults: true,
  });
  const profiles = input?.includePublicProfiles === false ? 0 : 2;
  return phrases * googlePerQuery + profiles * profilePerQuery;
}

export function dataForSeoCostMicrosFromApi(costUsd: number | null | undefined): number | null {
  if (costUsd == null || !Number.isFinite(costUsd)) return null;
  return usdToMicros(costUsd);
}