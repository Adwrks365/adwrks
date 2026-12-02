import type { Locale } from "@/i18n/routing";

/** Region id → first dropdown link label (region landing page), not the accordion group title. */
const REGION_PAGE_LABEL: Record<string, { he: string; en: string }> = {
  north: {
    he: "שיווק דיגיטלי בצפון",
    en: "Digital Marketing in Northern Israel",
  },
  sharon: {
    he: "שיווק דיגיטלי בשרון",
    en: "Digital Marketing in the Sharon Area",
  },
  center: {
    he: "שיווק דיגיטלי במרכז",
    en: "Digital Marketing in Central Israel",
  },
  south: {
    he: "שיווק דיגיטלי בדרום",
    en: "Digital Marketing in Southern Israel",
  },
  "jerusalem-area": {
    he: "שיווק דיגיטלי באזור ירושלים",
    en: "Digital Marketing in the Jerusalem Area",
  },
  krayot: {
    he: "אזור הקריות",
    en: "Krayot Area",
  },
};

/** City / sub-region display names in service-area menus (may differ from LOCATION_* .name). */
const NAV_CITY_LABEL: Partial<Record<string, { he: string; en: string }>> = {
  jerusalem: { he: "ירושלים", en: "Jerusalem" },
};

export function serviceAreaRegionPageLabel(regionId: string, locale: Locale): string {
  const row = REGION_PAGE_LABEL[regionId];
  if (!row) return regionId;
  return locale === "en" ? row.en : row.he;
}

export function serviceAreaNavCityLabel(cityId: string, locale: Locale, fallback: string): string {
  const row = NAV_CITY_LABEL[cityId];
  if (!row) return fallback;
  return locale === "en" ? row.en : row.he;
}