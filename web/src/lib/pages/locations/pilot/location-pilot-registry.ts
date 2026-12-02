import type { Locale } from "@/i18n/routing";
import {
  getTelAvivPilotPageContent,
  getTelAvivPilotPageContentEn,
} from "./tel-aviv-pilot-content";
import type { LocationPilotPageContent } from "./location-pilot-types";
import { getWave1PilotPageContent, isWave1PilotCityId } from "./location-pilot-wave1-he";
import { getWave1PilotPageContentEn, isWave1PilotCityIdEn } from "./location-pilot-wave1-en";
import { getWave2PilotPageContent, isWave2PilotRegionId } from "./location-pilot-wave2-he";
import { getWave2PilotPageContentEn, isWave2PilotRegionIdEn } from "./location-pilot-wave2-en";
import { getWave3PilotPageContent, isWave3PilotCityId } from "./location-pilot-wave3-he";
import { getWave3PilotPageContentEn, isWave3PilotCityIdEn } from "./location-pilot-wave3-en";

export function getLocationPilotPageContent(
  entityId: string,
  locale: Locale = "he",
): LocationPilotPageContent | null {
  if (entityId === "tel-aviv") {
    return locale === "en" ? getTelAvivPilotPageContentEn() : getTelAvivPilotPageContent();
  }
  if (locale === "en") {
    if (isWave1PilotCityIdEn(entityId)) return getWave1PilotPageContentEn(entityId);
    if (isWave3PilotCityIdEn(entityId)) return getWave3PilotPageContentEn(entityId);
    if (isWave2PilotRegionIdEn(entityId)) return getWave2PilotPageContentEn(entityId);
    return null;
  }
  if (isWave1PilotCityId(entityId)) return getWave1PilotPageContent(entityId);
  if (isWave3PilotCityId(entityId)) return getWave3PilotPageContent(entityId);
  if (isWave2PilotRegionId(entityId)) return getWave2PilotPageContent(entityId);
  return null;
}

export function getLocationPilotSeo(
  cityId: string,
  locale: Locale = "he",
): { title: string; description: string } | null {
  return getLocationPilotPageContent(cityId, locale)?.seo ?? null;
}