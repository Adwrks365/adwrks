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

const WAVE2_REGION_SUBREGION_LINKS: Partial<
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

function cityLinkLabel(cityId: string, defaultLabel: string): string {
  if (cityId === "jerusalem") return "ירושלים";
  return defaultLabel;
}

export function buildWave2RegionCityLinks(regionId: keyof typeof WAVE2_REGION_CITY_IDS): PilotRegionCityLink[] {
  const cityLinks = WAVE2_REGION_CITY_IDS[regionId].map((cityId) => {
    const route = locationRouteById(cityId);
    const copy = LOCATION_HE[cityId];
    if (!route || !copy) throw new Error(`Wave2 region city missing route/copy: ${cityId}`);
    return { href: route.he, label: cityLinkLabel(cityId, copy.name) };
  });

  const subLinks = (WAVE2_REGION_SUBREGION_LINKS[regionId] ?? []).map((sub) => {
    const route = locationRouteById(sub.id);
    if (!route || route.kind !== "region") throw new Error(`Wave2 sub-region missing route: ${sub.id}`);
    return { href: route.he, label: sub.label, description: sub.description };
  });

  return [...cityLinks, ...subLinks];
}