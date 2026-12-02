import type { SearchVisibilityLocale } from "./types";

const LABELS: Record<string, { he: string; en: string }> = {
  IL: { he: "ישראל", en: "Israel" },
  US: { he: "ארצות הברית", en: "United States" },
};

export function searchLocationLabel(countryCode: string, locale: SearchVisibilityLocale): string {
  const code = countryCode.toUpperCase();
  const row = LABELS[code];
  if (row) return locale === "en" ? row.en : row.he;
  return code;
}

/** City-level SERP when we have a service area (mock + live country stack). */
export function resolveSearchLocationSent(input: {
  countryCode: string;
  serviceArea?: string | null;
  locale: SearchVisibilityLocale;
}): string {
  const country = searchLocationLabel(input.countryCode, input.locale);
  const area = input.serviceArea?.trim();
  if (area && area !== country) {
    return input.locale === "en" ? `${area}, ${country}` : `${area}, ${country}`;
  }
  return country;
}