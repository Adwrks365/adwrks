import { businessAiProviderMode } from "@/lib/business-visibility/ai-provider-mode";
import { visibilityProviderMode } from "@/lib/search-visibility/provider-mode";

export function dataForSeoCredentialsConfigured(): boolean {
  return Boolean(
    process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim(),
  );
}

export function backlinksSummaryLiveEnabled(): boolean {
  return (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase() === "live";
}

export type LiveVisibilityComponents = {
  openAi: boolean;
  organicSerp: boolean;
  publicProfileSearch: boolean;
  backlinksSummary: boolean;
};

export function liveVisibilityComponents(): LiveVisibilityComponents {
  const organicSerp = visibilityProviderMode() === "live";
  const openAi = businessAiProviderMode() === "live";
  const publicProfileSearch = dataForSeoCredentialsConfigured();
  const backlinksSummary = backlinksSummaryLiveEnabled();
  return { openAi, organicSerp, publicProfileSearch, backlinksSummary };
}

/** Any provider that may incur API spend for a business-visibility run. */
export function usesPaidVisibilityProviders(): boolean {
  const c = liveVisibilityComponents();
  return c.openAi || c.organicSerp || c.publicProfileSearch || c.backlinksSummary;
}

/** SERP-only route (search-visibility) live mode. */
export function usesPaidSearchVisibilityRoute(): boolean {
  return visibilityProviderMode() === "live";
}