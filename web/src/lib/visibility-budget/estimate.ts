import { DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD } from "@/lib/business-visibility/domain-authority";
import { visibilityCostEstimate } from "@/lib/search-visibility/cost-estimate";
import { OPENAI_VISIBILITY_RESERVE_USD } from "./config";
import { liveVisibilityComponents, type LiveVisibilityComponents } from "./paid-providers";

/** 2× DataForSEO organic live tasks, depth 10 (public profile search). */
export const PUBLIC_PROFILE_SERP_RESERVE_USD = Number.parseFloat(
  process.env.VISIBILITY_PUBLIC_PROFILE_RESERVE_USD ?? "0.014",
);

export type VisibilitySpendEstimate = {
  reserveUsd: number;
  breakdown: Record<string, number>;
  components: LiveVisibilityComponents;
};

function componentFlags(input?: {
  phraseCount?: number;
  includeOpenAi?: boolean;
  includePublicProfileSearch?: boolean;
  includeBacklinks?: boolean;
  includeOrganicSerp?: boolean;
}): LiveVisibilityComponents {
  const live = liveVisibilityComponents();
  return {
    openAi: input?.includeOpenAi ?? live.openAi,
    organicSerp: input?.includeOrganicSerp ?? live.organicSerp,
    publicProfileSearch: input?.includePublicProfileSearch ?? live.publicProfileSearch,
    backlinksSummary: input?.includeBacklinks ?? live.backlinksSummary,
  };
}

/** Upper-bound reservation for one paid visibility report (business suite or standalone SERP). */
export function estimatePaidVisibilityReportUsd(input?: {
  phraseCount?: number;
  includeOpenAi?: boolean;
  includePublicProfileSearch?: boolean;
  includeBacklinks?: boolean;
  includeOrganicSerp?: boolean;
}): VisibilitySpendEstimate {
  const components = componentFlags(input);
  const phrases = Math.min(3, Math.max(1, input?.phraseCount ?? 3));
  const serp = visibilityCostEstimate();
  const perPhraseMax = serp.estimatedUsdMax / 3;

  const breakdown: Record<string, number> = {};
  let reserveUsd = 0;

  if (components.organicSerp) {
    const googleUsd = Number((perPhraseMax * phrases).toFixed(4));
    breakdown.dataforseo_serp = googleUsd;
    reserveUsd += googleUsd;
  }

  if (components.openAi) {
    breakdown.openai = OPENAI_VISIBILITY_RESERVE_USD;
    reserveUsd += OPENAI_VISIBILITY_RESERVE_USD;
  }

  if (components.publicProfileSearch) {
    breakdown.dataforseo_public_profiles = PUBLIC_PROFILE_SERP_RESERVE_USD;
    reserveUsd += PUBLIC_PROFILE_SERP_RESERVE_USD;
  }

  if (components.backlinksSummary) {
    breakdown.dataforseo_backlinks_summary = DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD;
    reserveUsd += DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD;
  }

  return {
    reserveUsd: Number(reserveUsd.toFixed(4)),
    breakdown,
    components,
  };
}

export { usesPaidVisibilityProviders, usesPaidSearchVisibilityRoute } from "./paid-providers";