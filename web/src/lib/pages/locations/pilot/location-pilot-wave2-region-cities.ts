import type { Locale } from "@/i18n/routing";
import { LOCATION_EN } from "../copy-en";
import { LOCATION_HE } from "../copy-he";
import { locationRouteById } from "../paths";
import type { PilotRegionCityLink } from "./location-pilot-types";

export const WAVE2_REGION_CITY_IDS = {
  north: ["karmiel", "haifa", "akko", "afula"],
  krayot: ["haifa", "karmiel"],
  sharon: ["netanya", "herzliya", "hadera", "kfar-saba", "raanana"],
  center: ["tel-aviv", "ramat-gan", "petah-tikva", "rishon-lezion", "holon", "bat-yam"],
  south: ["beer-sheva", "ashdod", "ashkelon"],
  "jerusalem-area": ["jerusalem"],
} as const satisfies Record<string, readonly string[]>;

const WAVE2_REGION_SUBREGION_LINKS_HE: Partial<
  Record<keyof typeof WAVE2_REGION_CITY_IDS, readonly { id: string; label: string; description: string }[]>
> = {
  north: [
    {
      id: "krayot",
      label: "אזור הקריות",
      description: "פתרונות פרסום, שיווק וקידום לעסקים באזור הקריות.",
    },
  ],
};

const WAVE2_REGION_SUBREGION_LINKS_EN: Partial<
  Record<keyof typeof WAVE2_REGION_CITY_IDS, readonly { id: string; label: string; description: string }[]>
> = {
  north: [
    {
      id: "krayot",
      label: "Krayot area",
      description: "Advertising, SEO, and social for businesses in the Krayot.",
    },
  ],
};

function cityLinkLabel(cityId: string, defaultLabel: string, locale: Locale): string {
  if (cityId === "jerusalem") return locale === "en" ? "Jerusalem" : "ירושלים";
  return defaultLabel;
}

export function buildWave2RegionCityLinks(
  regionId: keyof typeof WAVE2_REGION_CITY_IDS,
  locale: Locale = "he",
): PilotRegionCityLink[] {
  const copyTable = locale === "en" ? LOCATION_EN : LOCATION_HE;
  const subLinksTable = locale === "en" ? WAVE2_REGION_SUBREGION_LINKS_EN : WAVE2_REGION_SUBREGION_LINKS_HE;

  const cityLinks = WAVE2_REGION_CITY_IDS[regionId].map((cityId) => {
    const route = locationRouteById(cityId);
    const copy = copyTable[cityId];
    if (!route || !copy) throw new Error(`Wave2 region city missing route/copy: ${cityId}`);
    return {
      href: locale === "en" ? route.en : route.he,
      label: cityLinkLabel(cityId, copy.name, locale),
    };
  });

  const subLinks = (subLinksTable[regionId] ?? []).map((sub) => {
    const route = locationRouteById(sub.id);
    if (!route || route.kind !== "region") throw new Error(`Wave2 sub-region missing route: ${sub.id}`);
    return {
      href: locale === "en" ? route.en : route.he,
      label: sub.label,
      description: sub.description,
    };
  });

  return [...cityLinks, ...subLinks];
}