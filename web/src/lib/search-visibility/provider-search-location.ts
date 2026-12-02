import { searchLocationLabel } from "./location-label";
import {
  type SearchLocationSelection,
  resolveIsraelProviderLocation,
} from "./israel-search-locations";
import type { SearchVisibilityLocale } from "./types";

export const DATAFORSEO_COUNTRY_CODE: Record<string, number> = {
  IL: 2376,
  US: 2840,
};

export type ProviderSearchLocation = {
  locationCode: number;
  /** Shown as «מיקום החיפוש שנבדק». Matches provider request. */
  reportSearchLabel: string;
  granularity: "city" | "country";
};

export function resolveProviderSearchLocation(input: {
  countryCode: string;
  locale: SearchVisibilityLocale;
  searchLocation: SearchLocationSelection;
}): ProviderSearchLocation {
  const country = input.countryCode.toUpperCase();
  if (country === "IL") {
    return resolveIsraelProviderLocation({
      countryCode: country,
      locale: input.locale,
      selection: input.searchLocation,
    });
  }

  const countryCode = DATAFORSEO_COUNTRY_CODE[country] ?? DATAFORSEO_COUNTRY_CODE.IL;
  const countryLabel = searchLocationLabel(country, input.locale);
  return {
    locationCode: countryCode,
    reportSearchLabel: countryLabel,
    granularity: "country",
  };
}

export type { SearchLocationSelection } from "./israel-search-locations";
export {
  matchIsraelSearchCity,
  suggestSearchCityFromServiceAreas,
  pickerOptions,
  selectionFromPickerValue,
  defaultPickerValue,
  searchLocationDisplayLabel,
} from "./israel-search-locations";