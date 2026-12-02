import type { Locale } from "@/i18n/routing";
import { normalizePath } from "@/lib/content/paths";
import { locationRouteByPath } from "../paths";

/** Wave 1 — Hebrew city pilots (incl. Tel Aviv, already live). */
export const LOCATION_PILOT_WAVE1_HE = new Set([
  "tel-aviv",
  "karmiel",
  "haifa",
  "netanya",
  "herzliya",
  "jerusalem",
  "ramat-gan",
]);

/** Wave 3 — remaining Hebrew city pilots (URLs unchanged). */
export const LOCATION_PILOT_WAVE3_HE = new Set([
  "akko",
  "afula",
  "hadera",
  "petah-tikva",
  "rishon-lezion",
  "holon",
  "bat-yam",
  "kfar-saba",
  "raanana",
  "beer-sheva",
  "ashdod",
  "ashkelon",
]);

/** All Hebrew city pages on the pilot template (Waves 1+3). */
export const LOCATION_PILOT_ALL_CITIES_HE = new Set([...LOCATION_PILOT_WAVE1_HE, ...LOCATION_PILOT_WAVE3_HE]);

/** Wave 2 — Hebrew region pilots (existing regional URLs + Jerusalem area). */
export const LOCATION_PILOT_WAVE2_REGION_HE = new Set([
  "north",
  "krayot",
  "center",
  "sharon",
  "south",
  "jerusalem-area",
]);

export function isLocationPilotPage(pathKey: string, locale: Locale): boolean {
  if (locale !== "he") return false;
  const route = locationRouteByPath(normalizePath(pathKey));
  if (!route) return false;
  if (route.kind === "city") return LOCATION_PILOT_ALL_CITIES_HE.has(route.id);
  if (route.kind === "region") return LOCATION_PILOT_WAVE2_REGION_HE.has(route.id);
  return false;
}

/** @deprecated use isLocationPilotPage — kept for imports during rollout */
export function isTelAvivPilotPage(pathKey: string, locale: Locale): boolean {
  return (
    locale === "he" &&
    normalizePath(pathKey) === normalizePath("/סוכנות-שיווק-דיגיטלי-בתל-אביב/")
  );
}

/** Alias for rollout docs / feature flags. */
export const isLocationPilotEnabled = isLocationPilotPage;