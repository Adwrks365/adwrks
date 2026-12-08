import { usdToMicros } from "./money-micros";
import {
  visibilityBudgetEnforced,
  visibilityOpenAiDailyBudgetMicros,
  visibilityOpenAiMaxEstimatedInputTokens,
  visibilityOpenAiMaxEstimatedOutputTokens,
  visibilityOpenAiMaxQueriesPerCheck,
} from "./visibility-budget-config";
import {
  markVisibilityChargeUncertain,
  reserveVisibilityProviderMicros,
  settleVisibilityProviderMicros,
  visibilityBudgetStore,
} from "./visibility-budget";

const OPENAI_PROVIDER = "openai";

/** Conservative per Responses call (gpt-4.1-mini + optional web_search_preview). */
export function estimateOpenAiVisibilityQueryMicros(input: { withWebSearch: boolean }): number {
  const baseUsd = input.withWebSearch ? 0.006 : 0.0015;
  return usdToMicros(baseUsd);
}

/** List-price token ceiling + web_search tool buffer (gpt-4.1-mini). */
export function estimateOpenAiVisibilityQueryMaxMicros(input: { withWebSearch: boolean }): number {
  const inTok = visibilityOpenAiMaxEstimatedInputTokens();
  const outTok = visibilityOpenAiMaxEstimatedOutputTokens();
  const tokenUsd = (inTok / 1_000_000) * 0.4 + (outTok / 1_000_000) * 1.6;
  const webUsd = input.withWebSearch ? 0.002 : 0;
  return usdToMicros(Number((tokenUsd + webUsd).toFixed(6)));
}

export function estimateOpenAiFullCheckMicros(queryCount: number): number {
  const n = Math.min(visibilityOpenAiMaxQueriesPerCheck(), Math.max(0, queryCount));
  if (n <= 0) return 0;
  return n * estimateOpenAiVisibilityQueryMaxMicros({ withWebSearch: true });
}

export function openAiUsageMicrosFromResponse(data: {
  usage?: { input_tokens?: number; output_tokens?: number };
}): number | null {
  const inTok = data.usage?.input_tokens;
  const outTok = data.usage?.output_tokens;
  if (typeof inTok !== "number" || typeof outTok !== "number") return null;
  if (inTok > visibilityOpenAiMaxEstimatedInputTokens()) return null;
  const inputUsd = (inTok / 1_000_000) * 0.4;
  const outputUsd = (outTok / 1_000_000) * 1.6;
  return usdToMicros(Number((inputUsd + outputUsd).toFixed(6)));
}

export type OpenAiBudgetGate =
  | { ok: true }
  | { ok: false; reason: "provider_budget_cap" | "budget_not_configured" | "invalid_budget" };

export async function reserveOpenAiVisibilityCall(input: {
  estimatedMicros: number;
  cacheKey: string;
}): Promise<OpenAiBudgetGate> {
  if (input.estimatedMicros <= 0) return { ok: false, reason: "invalid_budget" };
  const store = visibilityBudgetStore();
  if (store === "off") {
    if (visibilityBudgetEnforced()) return { ok: false, reason: "budget_not_configured" };
    return { ok: true };
  }
  const cap = visibilityOpenAiDailyBudgetMicros();
  const res = await reserveVisibilityProviderMicros({
    provider: OPENAI_PROVIDER,
    micros: input.estimatedMicros,
    capMicros: cap,
  });
  if (!res.ok) return { ok: false, reason: "provider_budget_cap" };
  return { ok: true };
}

export async function settleOpenAiVisibilityCall(input: {
  reservedMicros: number;
  actualMicros: number;
  uncertain: boolean;
  cacheKey: string;
}): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "off") return;
  if (input.uncertain) {
    await markVisibilityChargeUncertain({
      micros: input.reservedMicros,
      cacheKey: input.cacheKey,
      note: "openai_call_uncertain",
    });
    return;
  }
  await settleVisibilityProviderMicros({
    provider: OPENAI_PROVIDER,
    reservedMicros: input.reservedMicros,
    actualMicros: input.actualMicros,
    capMicros: visibilityOpenAiDailyBudgetMicros(),
  });
}

export async function withOpenAiVisibilityBudget<T>(input: {
  cacheKey: string;
  withWebSearch: boolean;
  run: () => Promise<{
    value: T;
    usageMicros: number | null;
    uncertain?: boolean;
  }>;
}): Promise<
  | { ok: true; value: T }
  | { ok: false; reason: "provider_budget_cap" | "budget_not_configured" | "invalid_budget" }
> {
  const estimatedMicros = estimateOpenAiVisibilityQueryMaxMicros({ withWebSearch: input.withWebSearch });
  const reserved = await reserveOpenAiVisibilityCall({ estimatedMicros, cacheKey: input.cacheKey });
  if (!reserved.ok) return { ok: false, reason: reserved.reason };

  try {
    const result = await input.run();
    const actualMicros = result.usageMicros ?? estimatedMicros;
    await settleOpenAiVisibilityCall({
      reservedMicros: estimatedMicros,
      actualMicros: result.uncertain ? 0 : actualMicros,
      uncertain: Boolean(result.uncertain),
      cacheKey: input.cacheKey,
    });
    return { ok: true, value: result.value };
  } catch (error) {
    const uncertain = error instanceof Error && error.name === "TimeoutError";
    if (uncertain) {
      await settleOpenAiVisibilityCall({
        reservedMicros: estimatedMicros,
        actualMicros: 0,
        uncertain: true,
        cacheKey: input.cacheKey,
      });
    }
    throw error;
  }
}