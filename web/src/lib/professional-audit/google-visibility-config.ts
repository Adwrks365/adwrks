import type { SearchVisibilityLocale } from "@/lib/search-visibility/types";
import type { SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";
import { matchIsraelSearchCity } from "@/lib/search-visibility/israel-search-locations";
import type { ProfessionalAuditMarket } from "./types";

export const GOOGLE_VISIBILITY_DEFAULT_PHRASE_COUNT = 5;
export const GOOGLE_VISIBILITY_MAX_PHRASES = 10;
export const GOOGLE_VISIBILITY_DEFAULT_DEPTH = 100;
export const GOOGLE_VISIBILITY_MIN_DEPTH = 10;
export const GOOGLE_VISIBILITY_MAX_DEPTH = 100;

export type GoogleVisibilityDevice = "mobile" | "desktop";

export type GoogleVisibilitySettings = {
  /** Admin-approved phrases only — never run unapproved suggestions. */
  approvedKeywords: string[];
  searchLanguageCode: string;
  countryCode: string;
  locationLabel: string;
  searchLocation: SearchLocationSelection;
  depth: number;
  devices: GoogleVisibilityDevice[];
  /** Organic live advanced — optional add-on per DataForSEO pricing. */
  loadAsyncAiOverview: boolean;
  /** Skip SERP cache — charges provider when live (admin must approve). */
  forceRefresh?: boolean;
};

export function normalizeGoogleVisibilitySettings(input: {
  approvedKeywords?: string[];
  searchLanguageCode?: string;
  countryCode?: string;
  locationLabel?: string;
  searchLocation?: SearchLocationSelection;
  depth?: number;
  devices?: GoogleVisibilityDevice[];
  loadAsyncAiOverview?: boolean;
  forceRefresh?: boolean;
  market?: ProfessionalAuditMarket;
  locationLabelFromForm?: string;
}): GoogleVisibilitySettings {
  const raw = (input.approvedKeywords ?? [])
    .map((k) => k.trim())
    .filter(Boolean);
  const approvedKeywords = [...new Set(raw)].slice(0, GOOGLE_VISIBILITY_MAX_PHRASES);

  const countryCode = (input.countryCode ?? input.market?.countryCode ?? "IL").toUpperCase().slice(0, 2);
  const searchLanguageCode =
    input.searchLanguageCode?.trim() ||
    (input.market?.language === "en" ? "en" : "he");

  const locationLabel = input.locationLabel?.trim() || input.locationLabelFromForm?.trim() || "ישראל";

  let searchLocation: SearchLocationSelection = input.searchLocation ?? { granularity: "country" };
  if (!input.searchLocation && countryCode === "IL") {
    const city = matchIsraelSearchCity(locationLabel);
    if (city) {
      searchLocation = {
        granularity: "city",
        locationCode: city.code,
        cityLabel: city.nameHe,
      };
    }
  }

  const depth = Math.min(
    GOOGLE_VISIBILITY_MAX_DEPTH,
    Math.max(GOOGLE_VISIBILITY_MIN_DEPTH, input.depth ?? GOOGLE_VISIBILITY_DEFAULT_DEPTH),
  );

  const devicesRaw = input.devices?.length ? input.devices : (["mobile"] as GoogleVisibilityDevice[]);
  const devices = [...new Set(devicesRaw)].filter((d) => d === "mobile" || d === "desktop").slice(0, 2);
  const devicesFinal = devices.length ? devices : (["mobile"] as GoogleVisibilityDevice[]);

  return {
    approvedKeywords,
    searchLanguageCode,
    countryCode,
    locationLabel,
    searchLocation,
    depth,
    devices: devicesFinal,
    loadAsyncAiOverview: input.loadAsyncAiOverview !== false,
    forceRefresh: input.forceRefresh === true,
  };
}

export function searchLocaleForMarket(market: ProfessionalAuditMarket): SearchVisibilityLocale {
  return market.language === "en" ? "en" : "he";
}