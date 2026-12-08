import { isValidVisibilityBudgetMicros, usdToMicros } from "./money-micros";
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
import type { VisibilityChargeDisposition } from "./visibility-charge-policy";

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
  if (!isValidVisibilityBudgetMicros(cap)) return { ok: false, reason: "invalid_budget" };
  const res = await reserveVisibilityProviderMicros({
    provider: OPENAI_PROVIDER,
    micros: input.estimatedMicros,
    capMicros: cap,
  });
  if (!res.ok) return { ok: false, reason: "provider_budget_cap" };
  return { ok: true };
}

/** Maps settlement to charge disposition (reserve release only when not_charged). */
export function openAiSettlementMicros(input: {
  reservedMicros: number;
  actualMicros: number;
  uncertain: boolean;
}): { billMicros: number; disposition: VisibilityChargeDisposition } {
  if (input.uncertain) {
    return { billMicros: input.reservedMicros, disposition: "uncertain" };
  }
  if (input.actualMicros <= 0) {
    return { billMicros: 0, disposition: "not_charged" };
  }
  return { billMicros: input.actualMicros, disposition: "confirmed" };
}

export async function settleOpenAiVisibilityCall(input: {
  reservedMicros: number;
  actualMicros: number;
  uncertain: boolean;
  cacheKey: string;
}): Promise<void> {
  const store = visibilityBudgetStore();
  if (store === "off") return;
  const { billMicros, disposition } = openAiSettlementMicros(input);
  if (disposition === "uncertain") {
    await markVisibilityChargeUncertain({
      micros: input.reservedMicros,
      cacheKey: input.cacheKey,
      note: "openai_call_uncertain",
    });
  }
  await settleVisibilityProviderMicros({
    provider: OPENAI_PROVIDER,
    reservedMicros: input.reservedMicros,
    actualMicros: billMicros,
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

  let settled = false;
  try {
    const result = await input.run();
    const uncertain = Boolean(result.uncertain);
    const actualMicros = uncertain ? 0 : (result.usageMicros ?? estimatedMicros);
    await settleOpenAiVisibilityCall({
      reservedMicros: estimatedMicros,
      actualMicros,
      uncertain,
      cacheKey: input.cacheKey,
    });
    settled = true;
    return { ok: true, value: result.value };
  } catch (error) {
    if (!settled) {
      const uncertain = error instanceof Error && error.name === "TimeoutError";
      await settleOpenAiVisibilityCall({
        reservedMicros: estimatedMicros,
        actualMicros: 0,
        uncertain,
        cacheKey: input.cacheKey,
      });
      settled = true;
    }
    throw error;
  }
}