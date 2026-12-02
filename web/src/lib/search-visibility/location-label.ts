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
