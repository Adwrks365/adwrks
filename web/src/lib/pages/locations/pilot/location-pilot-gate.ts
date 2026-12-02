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

export function isLocationPilotPage(pathKey: string, locale: Locale): boolean {
  if (locale !== "he") return false;
  const route = locationRouteByPath(normalizePath(pathKey));
  if (!route || route.kind !== "city") return false;
  return LOCATION_PILOT_WAVE1_HE.has(route.id);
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