import { usdToMicros } from "./money-micros";
import { visibilityOpenAiDailyBudgetMicros } from "./visibility-budget-config";
import { visibilityBudgetStore } from "./visibility-budget-store";

/** Conservative per Responses call (gpt-4.1-mini + optional web_search_preview). */
export function estimateOpenAiVisibilityQueryMicros(input: { withWebSearch: boolean }): number {
  const baseUsd = input.withWebSearch ? 0.006 : 0.0015;
  return usdToMicros(baseUsd);
}

async function recordProviderMicrosSupabase(micros: number): Promise<boolean> {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  if (!url || !key) return false;
  const day = new Date().toISOString().slice(0, 10);
  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/visibility_record_provider_micros`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      p_day: day,
      p_provider: "openai",
      p_micros: micros,
      p_cap: visibilityOpenAiDailyBudgetMicros(),
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) return false;
  const json = (await res.json()) as { ok?: boolean };
  return Boolean(json.ok);
}

export async function recordOpenAiVisibilitySpend(input: {
  micros: number;
  withWebSearch: boolean;
  model: string;
}): Promise<void> {
  if (input.micros <= 0) return;
  const store = visibilityBudgetStore();
  if (store === "memory") {
    console.info("[visibility-openai]", { micros: input.micros, model: input.model, web: input.withWebSearch });
    return;
  }
  if (store !== "supabase") return;
  const ok = await recordProviderMicrosSupabase(input.micros);
  if (!ok) console.warn("[visibility-openai] provider cap rejected spend");
}

export function openAiUsageMicrosFromResponse(data: {
  usage?: { input_tokens?: number; output_tokens?: number };
}): number | null {
  const inTok = data.usage?.input_tokens;
  const outTok = data.usage?.output_tokens;
  if (typeof inTok !== "number" || typeof outTok !== "number") return null;
  const inputUsd = (inTok / 1_000_000) * 0.4;
  const outputUsd = (outTok / 1_000_000) * 1.6;
  return usdToMicros(Number((inputUsd + outputUsd).toFixed(6)));
}