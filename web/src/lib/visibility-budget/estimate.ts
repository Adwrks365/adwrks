import { DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD } from "@/lib/business-visibility/domain-authority";
import { businessAiProviderMode } from "@/lib/business-visibility/ai-provider-mode";
import { visibilityProviderMode } from "@/lib/search-visibility/provider-mode";
import { visibilityCostEstimate } from "@/lib/search-visibility/cost-estimate";
import { OPENAI_VISIBILITY_RESERVE_USD } from "./config";

/** ~2 public SERP tasks (depth 10) per full business visibility report. */
const PUBLIC_PROFILE_SERP_RESERVE_USD = Number.parseFloat(
  process.env.VISIBILITY_PUBLIC_PROFILE_RESERVE_USD ?? "0.012",
);

export type VisibilitySpendEstimate = {
  reserveUsd: number;
  breakdown: Record<string, number>;
};

function backlinksReserveUsd(): number {
  const mode = (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase();
  if (mode !== "live") return 0;
  return DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD;
}

/** Upper-bound reservation for one paid visibility report (business suite or standalone SERP). */
export function estimatePaidVisibilityReportUsd(input?: {
  phraseCount?: number;
  includeOpenAi?: boolean;
  includePublicProfileSearch?: boolean;
  includeBacklinks?: boolean;
}): VisibilitySpendEstimate {
  const phrases = Math.min(3, Math.max(1, input?.phraseCount ?? 3));
  const serp = visibilityCostEstimate();
  const perPhraseMax = serp.estimatedUsdMax / 3;
  const googleUsd = Number((perPhraseMax * phrases).toFixed(4));

  const breakdown: Record<string, number> = {};
  if (googleUsd > 0) breakdown.dataforseo_serp = googleUsd;

  let reserveUsd = googleUsd;

  const aiLive = input?.includeOpenAi ?? businessAiProviderMode() === "live";
  if (aiLive) {
    breakdown.openai = OPENAI_VISIBILITY_RESERVE_USD;
    reserveUsd += OPENAI_VISIBILITY_RESERVE_USD;
  }

  const profileLive =
    input?.includePublicProfileSearch ??
    (businessAiProviderMode() === "live" || visibilityProviderMode() === "live");
  if (profileLive) {
    breakdown.dataforseo_public_profiles = PUBLIC_PROFILE_SERP_RESERVE_USD;
    reserveUsd += PUBLIC_PROFILE_SERP_RESERVE_USD;
  }

  const backlinks = input?.includeBacklinks ?? backlinksReserveUsd() > 0;
  if (backlinks && backlinksReserveUsd() > 0) {
    breakdown.dataforseo_backlinks_summary = backlinksReserveUsd();
    reserveUsd += backlinksReserveUsd();
  }

  return { reserveUsd: Number(reserveUsd.toFixed(4)), breakdown };
}

export function usesPaidVisibilityProviders(): boolean {
  return businessAiProviderMode() === "live" || visibilityProviderMode() === "live";
}

/** Actual spend from a completed business visibility run (known provider meters only). */
export function actualSpendFromBusinessRun(parts: {
  googleProviderCostUsd?: number | null;
  openAiReserveUsd?: number;
  publicProfileUsd?: number;
  backlinksUsd?: number;
}): number {
  let total = parts.googleProviderCostUsd ?? 0;
  if (parts.openAiReserveUsd) total += parts.openAiReserveUsd;
  if (parts.publicProfileUsd) total += parts.publicProfileUsd;
  if (parts.backlinksUsd) total += parts.backlinksUsd;
  return Number(Math.max(0, total).toFixed(4));
}