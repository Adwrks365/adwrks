import { getTelAvivPilotPageContent } from "./tel-aviv-pilot-content";
import type { LocationPilotPageContent } from "./location-pilot-types";
import { getWave1PilotPageContent, isWave1PilotCityId } from "./location-pilot-wave1-he";

export function getLocationPilotPageContent(cityId: string): LocationPilotPageContent | null {
  if (cityId === "tel-aviv") return getTelAvivPilotPageContent();
  if (isWave1PilotCityId(cityId)) return getWave1PilotPageContent(cityId);
  return null;
}

export function getLocationPilotSeo(cityId: string): { title: string; description: string } | null {
  return getLocationPilotPageContent(cityId)?.seo ?? null;
}