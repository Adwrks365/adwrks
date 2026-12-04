import { DATAFORSEO_IL_CITIES, DATAFORSEO_IL_COUNTRY_CODE, type DataForSeoIlCity } from "./data/dataforseo-locations-il";
import { searchLocationLabel } from "./location-label";
import type { SearchVisibilityLocale } from "./types";

function normalizeToken(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/['׳"']/g, "")
    .replace(/\s+/g, " ");
}

function cityByCode(code: number): DataForSeoIlCity | undefined {
  return DATAFORSEO_IL_CITIES.find((c) => c.code === code);
}

/** Match free-text settlement to a supported DataForSEO city (IL). */
export function matchIsraelSearchCity(input: string): DataForSeoIlCity | null {
  const token = normalizeToken(input);
  if (!token) return null;
  for (const city of DATAFORSEO_IL_CITIES) {
    const keys = [city.nameHe, city.nameEn, ...city.aliases].map(normalizeToken);
    if (keys.some((k) => k === token || token.includes(k) || k.includes(token))) {
      return city;
    }
  }
  return null;
}

export function suggestSearchCityFromServiceAreas(areas: readonly string[]): DataForSeoIlCity | null {
  for (const area of areas) {
    for (const part of area.split(/[,،]/)) {
      const hit = matchIsraelSearchCity(part);
      if (hit) return hit;
    }
  }
  return null;
}

export type SearchLocationSelection =
  | { granularity: "country" }
  | { granularity: "city"; locationCode: number; cityLabel: string };

export function pickerOptions(locale: SearchVisibilityLocale): {
  countryLabel: string;
  cities: { code: number; label: string }[];
} {
  const countryLabel = locale === "en" ? "Countrywide" : "כל הארץ";
  const cities = [...DATAFORSEO_IL_CITIES]
    .map((c) => ({
      code: c.code,
      label: locale === "en" ? c.nameEn : c.nameHe,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, locale === "en" ? "en" : "he"));
  return { countryLabel, cities };
}

export function selectionFromPickerValue(
  value: string,
  locale: SearchVisibilityLocale,
): SearchLocationSelection {
  if (value === "country") return { granularity: "country" };
  const code = Number.parseInt(value.replace(/^city:/, ""), 10);
  const city = cityByCode(code);
  if (!city) return { granularity: "country" };
  const cityLabel = locale === "en" ? city.nameEn : city.nameHe;
  return { granularity: "city", locationCode: city.code, cityLabel };
}

export function defaultPickerValue(
  serviceAreas: readonly string[],
  countryCode: string,
  physicalLocation?: string | null,
): string {
  if (countryCode.toUpperCase() !== "IL") return "country";
  const countryWide = serviceAreas.some((a) => /^(ישראל|israel|כל הארץ)$/i.test(a.trim()));
  if (countryWide && !physicalLocation) return "country";
  if (physicalLocation) {
    const fromPhysical = matchIsraelSearchCity(physicalLocation);
    if (fromPhysical) return `city:${fromPhysical.code}`;
  }
  const suggested = suggestSearchCityFromServiceAreas(serviceAreas);
  return suggested ? `city:${suggested.code}` : "country";
}

export function searchLocationDisplayLabel(
  selection: SearchLocationSelection,
  countryCode: string,
  locale: SearchVisibilityLocale,
): string {
  const country = searchLocationLabel(countryCode, locale);
  if (selection.granularity === "country") return country;
  return `${selection.cityLabel}, ${country}`;
}

export function resolveIsraelProviderLocation(input: {
  countryCode: string;
  locale: SearchVisibilityLocale;
  selection: SearchLocationSelection;
}): {
  locationCode: number;
  reportSearchLabel: string;
  granularity: "city" | "country";
} {
  const country = input.countryCode.toUpperCase();
  if (country !== "IL") {
    const countryOnly = searchLocationLabel(country, input.locale);
    return {
      locationCode: country === "US" ? 2840 : DATAFORSEO_IL_COUNTRY_CODE,
      reportSearchLabel: countryOnly,
      granularity: "country",
    };
  }

  if (input.selection.granularity === "city") {
    const city = cityByCode(input.selection.locationCode);
    const label = city
      ? input.locale === "en"
        ? city.nameEn
        : city.nameHe
      : input.selection.cityLabel;
    return {
      locationCode: input.selection.locationCode,
      reportSearchLabel: searchLocationDisplayLabel(
        { granularity: "city", locationCode: input.selection.locationCode, cityLabel: label },
        country,
        input.locale,
      ),
      granularity: "city",
    };
  }

  return {
    locationCode: DATAFORSEO_IL_COUNTRY_CODE,
    reportSearchLabel: searchLocationLabel("IL", input.locale),
    granularity: "country",
  };
}