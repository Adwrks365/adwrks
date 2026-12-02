import { getTelAvivPilotPageContent } from "./tel-aviv-pilot-content";
import type { LocationPilotPageContent } from "./location-pilot-types";
import { getWave1PilotPageContent, isWave1PilotCityId } from "./location-pilot-wave1-he";
import { getWave2PilotPageContent, isWave2PilotRegionId } from "./location-pilot-wave2-he";
import { getWave3PilotPageContent, isWave3PilotCityId } from "./location-pilot-wave3-he";

export function getLocationPilotPageContent(entityId: string): LocationPilotPageContent | null {
  if (entityId === "tel-aviv") return getTelAvivPilotPageContent();
  if (isWave1PilotCityId(entityId)) return getWave1PilotPageContent(entityId);
  if (isWave3PilotCityId(entityId)) return getWave3PilotPageContent(entityId);
  if (isWave2PilotRegionId(entityId)) return getWave2PilotPageContent(entityId);
  return null;
}

export function getLocationPilotSeo(cityId: string): { title: string; description: string } | null {
  return getLocationPilotPageContent(cityId)?.seo ?? null;
}