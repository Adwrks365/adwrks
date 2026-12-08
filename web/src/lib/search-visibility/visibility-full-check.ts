import { estimateDataForSeoFreeVisibilityCheckMicros } from "./dataforseo-pricing";
import { estimateOpenAiFullCheckMicros } from "./visibility-openai-spend";
import { fullCheckBudgetContext } from "./visibility-check-context";
import {
  assertFullCheckAffordable,
  beginVisibilityFullCheck,
  finalizeVisibilityFullCheck,
  visibilityBudgetRequired,
  visibilityBudgetStore,
} from "./visibility-budget";

export type FullCheckBudgetGate =
  | { ok: true }
  | { ok: false; reason: "budget_cap" | "shared_quota_unavailable" | "invalid_budget" };

export type FullCheckBudgetFailureReason = "budget_cap" | "shared_quota_unavailable" | "invalid_budget";

export function estimateFreeVisibilityCheckReserveMicros(input?: {
  googlePhraseCount?: number;
  includePublicProfiles?: boolean;
  aiQueryCount?: number;
}): number {
  const dataForSeo = estimateDataForSeoFreeVisibilityCheckMicros({
    googlePhraseCount: input?.googlePhraseCount ?? 3,
    includePublicProfiles: input?.includePublicProfiles ?? true,
  });
  const openAi = estimateOpenAiFullCheckMicros(input?.aiQueryCount ?? 0);
  return dataForSeo + openAi;
}

export async function assertFreeVisibilityCheckAffordable(googlePhraseCount = 3): Promise<FullCheckBudgetGate> {
  if (visibilityBudgetStore() === "off" && !visibilityBudgetRequired()) return { ok: true };
  const estimate = estimateFreeVisibilityCheckReserveMicros({ googlePhraseCount });
  const afford = await assertFullCheckAffordable(estimate);
  if (!afford.ok) {
    if (afford.reason === "budget_cap") return { ok: false, reason: "budget_cap" };
    if (afford.reason === "invalid_budget") return { ok: false, reason: "invalid_budget" };
    return { ok: false, reason: "shared_quota_unavailable" };
  }
  return { ok: true };
}

export async function runWithVisibilityFullCheckBudget<T>(
  runId: string,
  input: { reserveMicros?: number; googlePhraseCount?: number; aiQueryCount?: number },
  fn: () => Promise<T>,
): Promise<{ ok: true; value: T } | { ok: false; reason: FullCheckBudgetFailureReason }> {
  const reserveMicros =
    input.reserveMicros ??
    estimateFreeVisibilityCheckReserveMicros({
      googlePhraseCount: input.googlePhraseCount ?? 3,
      aiQueryCount: input.aiQueryCount ?? 0,
    });
  if (visibilityBudgetStore() === "off" && !visibilityBudgetRequired()) {
    const value = await fn();
    return { ok: true, value };
  }
  const began = await beginVisibilityFullCheck({ runId, reserveMicros });
  if (!began.ok) {
    if (began.reason === "budget_cap") return { ok: false, reason: "budget_cap" };
    if (began.reason === "invalid_budget") return { ok: false, reason: "invalid_budget" };
    return { ok: false, reason: "shared_quota_unavailable" };
  }
  try {
    const value = await fullCheckBudgetContext.run(
      {
        runId,
        reservedMicros: reserveMicros,
        confirmedMicros: 0,
        uncertainMicros: 0,
      },
      fn,
    );
    return { ok: true, value };
  } finally {
    await finalizeVisibilityFullCheck({ runId });
  }
}