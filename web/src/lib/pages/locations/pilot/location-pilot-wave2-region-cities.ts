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

export function buildWave2RegionCityLinks(regionId: keyof typeof WAVE2_REGION_CITY_IDS): PilotRegionCityLink[] {
  return WAVE2_REGION_CITY_IDS[regionId].map((cityId) => {
    const route = locationRouteById(cityId);
    const copy = LOCATION_HE[cityId];
    if (!route || !copy) throw new Error(`Wave2 region city missing route/copy: ${cityId}`);
    return { href: route.he, label: copy.name };
  });
}