import {
  estimateDataForSeoLiveOrganicTaskUsd,
  estimateDataForSeoLiveOrganicTaskMicros,
} from "@/lib/search-visibility/dataforseo-pricing";
import { dataforSeoResolvePoisonedResults } from "@/lib/search-visibility/dataforseo-request-options";
import type { GoogleVisibilitySettings } from "./google-visibility-config";
import { GOOGLE_VISIBILITY_MAX_DEPTH } from "./google-visibility-config";

export type GoogleVisibilityCostBreakdown = {
  phraseCount: number;
  deviceCount: number;
  depth: number;
  tasks: number;
  perTaskUsdTypical: number;
  perTaskUsdMax: number;
  totalUsdTypical: number;
  totalUsdMax: number;
  loadAsyncAiOverview: boolean;
  poisonedResultsEnv: boolean;
};

function perTaskUsd(input: {
  depth: number;
  loadAsyncAiOverview: boolean;
  resolvePoisonedResults: boolean;
}): number {
  return estimateDataForSeoLiveOrganicTaskUsd({
    depth: input.depth,
    loadAsyncAiOverview: input.loadAsyncAiOverview,
    resolvePoisonedResults: input.resolvePoisonedResults,
  });
}

/** DataForSEO organic live only — no OpenAI, profiles, or backlinks. */
export function estimateGoogleVisibilityCost(settings: GoogleVisibilitySettings): GoogleVisibilityCostBreakdown {
  const phraseCount = settings.approvedKeywords.length;
  const deviceCount = settings.devices.length;
  const depth = Math.min(GOOGLE_VISIBILITY_MAX_DEPTH, settings.depth);
  const tasks = phraseCount * deviceCount;
  const loadAsyncAiOverview = settings.loadAsyncAiOverview;
  const poisoned = dataforSeoResolvePoisonedResults();

  const perTaskUsdTypical = perTaskUsd({
    depth,
    loadAsyncAiOverview,
    resolvePoisonedResults: false,
  });
  const perTaskUsdMax = perTaskUsd({
    depth,
    loadAsyncAiOverview,
    resolvePoisonedResults: poisoned,
  });

  return {
    phraseCount,
    deviceCount,
    depth,
    tasks,
    perTaskUsdTypical,
    perTaskUsdMax,
    totalUsdTypical: Number((tasks * perTaskUsdTypical).toFixed(6)),
    totalUsdMax: Number((tasks * perTaskUsdMax).toFixed(6)),
    loadAsyncAiOverview,
    poisonedResultsEnv: poisoned,
  };
}

export function estimateGoogleVisibilityReserveMicros(settings: GoogleVisibilitySettings): number {
  const c = estimateGoogleVisibilityCost(settings);
  return estimateDataForSeoLiveOrganicTaskMicros({
    depth: c.depth,
    loadAsyncAiOverview: c.loadAsyncAiOverview,
    resolvePoisonedResults: true,
  }) * c.tasks;
}