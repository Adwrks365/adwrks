import { searchLocationLabel } from "./location-label";
import type { SearchVisibilityLocale } from "./types";

/** DataForSEO `serp/google/locations/il` — country + verified cities. */
export const DATAFORSEO_COUNTRY_CODE: Record<string, number> = {
  IL: 2376,
  US: 2840,
};

/** City-level codes verified against DataForSEO locations list (IL). */
const DATAFORSEO_CITY_IL: Record<string, number> = {
  ירושלים: 1007856,
  jerusalem: 1007856,
};

export type ProviderSearchLocation = {
  locationCode: number;
  /** Shown as «מיקום החיפוש שנבדק». Matches provider request. */
  reportSearchLabel: string;
  granularity: "city" | "country";
};

function normalizeArea(raw: string | null | undefined): string {
  return raw?.trim() ?? "";
}

function resolveCityCode(countryCode: string, area: string): number | null {
  if (!area) return null;
  const country = countryCode.toUpperCase();
  if (country !== "IL") return null;
  const lower = area.toLowerCase();
  return DATAFORSEO_CITY_IL[area] ?? DATAFORSEO_CITY_IL[lower] ?? null;
}

export function resolveProviderSearchLocation(input: {
  countryCode: string;
  serviceArea?: string | null;
  locale: SearchVisibilityLocale;
}): ProviderSearchLocation {
  const country = input.countryCode.toUpperCase();
  const countryCode = DATAFORSEO_COUNTRY_CODE[country] ?? DATAFORSEO_COUNTRY_CODE.IL;
  const countryLabel = searchLocationLabel(country, input.locale);
  const area = normalizeArea(input.serviceArea);
  const cityCode = resolveCityCode(country, area);

  if (cityCode != null) {
    const reportSearchLabel =
      input.locale === "en" ? `${area}, ${countryLabel}` : `${area}, ${countryLabel}`;
    return {
      locationCode: cityCode,
      reportSearchLabel,
      granularity: "city",
    };
  }

  return {
    locationCode: countryCode,
    reportSearchLabel: countryLabel,
    granularity: "country",
  };
}