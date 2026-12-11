import {
  acquireVisibilityApiCallSlot,
  releaseVisibilityInflight,
  storeVisibilityCache,
  visibilityCacheKey,
  visibilityBudgetStore,
} from "@/lib/search-visibility/visibility-budget";
import { PROFESSIONAL_BUDGET_LANE } from "./professional-budget-config";
import type { DataForSeoLiveTaskResult } from "@/lib/search-visibility/dataforseo-live-task";

/** Bump when SERP request/parse semantics change. */
export const PROFESSIONAL_GOOGLE_VISIBILITY_ENGINE_VERSION = "gv-organic-live-1";

export const PROFESSIONAL_SERP_CACHE_TTL_HOURS = Number.parseInt(
  process.env.PROFESSIONAL_AUDIT_SERP_CACHE_TTL_HOURS ??
    process.env.VISIBILITY_CACHE_TTL_HOURS ??
    "6",
  10,
) || 6;

export type CachedSerpPayload = {
  engineVersion: string;
  collectedAt: string;
  result: DataForSeoLiveTaskResult;
};

export function professionalGoogleVisibilitySerpCacheKey(input: {
  phrase: string;
  locationCode: number;
  language: string;
  device: string;
  depth: number;
  loadAsyncAiOverview: boolean;
  resolvePoisonedResults: boolean;
  dataLane: string;
}): string {
  return visibilityCacheKey({
    ns: "professional_audit",
    lane: PROFESSIONAL_BUDGET_LANE,
    tool: "google_visibility",
    engine: PROFESSIONAL_GOOGLE_VISIBILITY_ENGINE_VERSION,
    kind: "organic_live_advanced",
    phrase: input.phrase,
    loc: String(input.locationCode),
    lang: input.language,
    device: input.device,
    depth: String(input.depth),
    ai: input.loadAsyncAiOverview ? "1" : "0",
    poison: input.resolvePoisonedResults ? "1" : "0",
    dataLane: input.dataLane,
  });
}

export type ProfessionalSerpFetchResult =
  | { ok: true; result: DataForSeoLiveTaskResult; fromCache: boolean; collectedAt: string }
  | { ok: false; reason: "in_flight" | "cache_unavailable" | "cache_parse_error" };

export async function fetchProfessionalGoogleVisibilitySerp(input: {
  checkId: string;
  cacheKey: string;
  bypassCache?: boolean;
  executeLive: () => Promise<DataForSeoLiveTaskResult>;
}): Promise<ProfessionalSerpFetchResult> {
  const store = visibilityBudgetStore();
  if (store === "off") {
    const result = await input.executeLive();
    return { ok: true, result, fromCache: false, collectedAt: new Date().toISOString() };
  }

  if (!input.bypassCache) {
    const slot = await acquireVisibilityApiCallSlot(input.cacheKey);
    if (!slot.ok) {
      if (slot.reason === "in_flight") return { ok: false, reason: "in_flight" };
      return { ok: false, reason: "cache_unavailable" };
    }
    if (slot.fromCache && slot.cached != null) {
      await releaseVisibilityInflight(input.cacheKey);
      const parsed = parseCachedSerpPayload(slot.cached);
      if (!parsed) return { ok: false, reason: "cache_parse_error" };
      return { ok: true, result: parsed.result, fromCache: true, collectedAt: parsed.collectedAt };
    }
  } else {
    const slot = await acquireVisibilityApiCallSlot(input.cacheKey);
    if (!slot.ok && slot.reason === "in_flight") return { ok: false, reason: "in_flight" };
    if (slot.ok && slot.fromCache) {
      await releaseVisibilityInflight(input.cacheKey);
    }
  }

  try {
    const result = await input.executeLive();
    const payload: CachedSerpPayload = {
      engineVersion: PROFESSIONAL_GOOGLE_VISIBILITY_ENGINE_VERSION,
      collectedAt: new Date().toISOString(),
      result,
    };
    await storeVisibilityCache(input.cacheKey, payload);
    return { ok: true, result, fromCache: false, collectedAt: payload.collectedAt };
  } finally {
    await releaseVisibilityInflight(input.cacheKey);
  }
}

function parseCachedSerpPayload(raw: unknown): CachedSerpPayload | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as CachedSerpPayload;
  if (o.engineVersion !== PROFESSIONAL_GOOGLE_VISIBILITY_ENGINE_VERSION) return null;
  if (!o.collectedAt || !o.result?.row) return null;
  return o;
}