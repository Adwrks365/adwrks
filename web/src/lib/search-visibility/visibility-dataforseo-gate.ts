import {
  dataForSeoCostMicrosFromApi,
  estimateDataForSeoLiveOrganicTaskMicros,
} from "./dataforseo-pricing";
import { fullCheckBudgetContext, fullCheckCanAffordAdditionalMicros } from "./visibility-check-context";
import {
  acquireVisibilityApiCallSlot,
  markVisibilityChargeUncertain,
  recordVisibilityApiCharge,
  releaseVisibilityInflight,
  storeVisibilityCache,
  visibilityBudgetRequired,
  visibilityBudgetStore,
  visibilityCacheKey,
} from "./visibility-budget";

export type DataForSeoGatedResult<T> =
  | { ok: true; value: T; fromCache: boolean }
  | { ok: false; reason: "budget_blocked" | "in_flight" | "full_check_not_reserved" | "cache_parse_error" };

export async function withDataForSeoPaidApiCall<T>(input: {
  cacheKeyParts: Record<string, string>;
  depth: number;
  loadAsyncAiOverview: boolean;
  resolvePoisonedResults?: boolean;
  provider: "dataforseo";
  kind: string;
  parseCached: (payload: unknown) => T | null;
  execute: () => Promise<{
    value: T;
    taskId: string | null;
    costUsd: number | null;
    cachePayload: unknown;
    chargeUncertain?: boolean;
  }>;
}): Promise<DataForSeoGatedResult<T>> {
  if (visibilityBudgetRequired() && visibilityBudgetStore() === "off") {
    return { ok: false, reason: "budget_blocked" };
  }

  const storeActive = visibilityBudgetStore() !== "off";
  const cacheKey = visibilityCacheKey({ provider: input.provider, kind: input.kind, ...input.cacheKeyParts });

  if (!storeActive) {
    const result = await input.execute();
    return { ok: true, value: result.value, fromCache: false };
  }

  const slot = await acquireVisibilityApiCallSlot(cacheKey);
  if (!slot.ok) {
    if (slot.reason === "in_flight") return { ok: false, reason: "in_flight" };
    if (slot.reason === "full_check_not_reserved") return { ok: false, reason: "full_check_not_reserved" };
    return { ok: false, reason: "budget_blocked" };
  }

  if (slot.fromCache && slot.cached != null) {
    await releaseVisibilityInflight(cacheKey);
    const parsed = input.parseCached(slot.cached);
    if (parsed == null) return { ok: false, reason: "cache_parse_error" };
    return { ok: true, value: parsed, fromCache: true };
  }

  const ctx = fullCheckBudgetContext.getStore();
  const runId = ctx?.runId ?? "unknown";
  const estimateMicros = estimateDataForSeoLiveOrganicTaskMicros({
    depth: input.depth,
    loadAsyncAiOverview: input.loadAsyncAiOverview,
    resolvePoisonedResults: input.resolvePoisonedResults,
  });

  if (!fullCheckCanAffordAdditionalMicros(estimateMicros)) {
    await releaseVisibilityInflight(cacheKey);
    return { ok: false, reason: "budget_blocked" };
  }

  try {
    const result = await input.execute();
    const costMicros = dataForSeoCostMicrosFromApi(result.costUsd) ?? (result.chargeUncertain ? estimateMicros : 0);
    const uncertain = Boolean(result.chargeUncertain) || (result.costUsd == null && !result.chargeUncertain && costMicros > 0);

    if (uncertain && costMicros > 0) {
      await markVisibilityChargeUncertain({
        micros: costMicros,
        cacheKey,
        note: `dataforseo_${input.kind}_uncertain`,
      });
    }

    await recordVisibilityApiCharge({
      runId,
      provider: input.provider,
      taskId: result.taskId,
      micros: uncertain ? 0 : costMicros,
      cacheKey,
      uncertain,
    });

    await storeVisibilityCache(cacheKey, result.cachePayload);
    return { ok: true, value: result.value, fromCache: false };
  } catch (error) {
    const uncertain = error instanceof Error && error.name === "TimeoutError";
    if (uncertain) {
      await markVisibilityChargeUncertain({
        micros: estimateMicros,
        cacheKey,
        note: `dataforseo_${input.kind}_timeout`,
      });
      await recordVisibilityApiCharge({
        runId,
        provider: input.provider,
        taskId: null,
        micros: 0,
        cacheKey,
        uncertain: true,
      });
    }
    throw error;
  } finally {
    await releaseVisibilityInflight(cacheKey);
  }
}