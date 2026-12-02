import type { Locale } from "@/i18n/routing";
import { LOCATION_EN } from "./copy-en";
import { LOCATION_HE } from "./copy-he";
import { HUB_EN_PATH, HUB_HE_PATH, locationRouteById } from "./paths";

/**
 * Logical geography (navigation, breadcrumbs, schema context).
 * Published URLs remain in `paths.ts` — hierarchy does not rewrite slugs.
 */

/** Five primary service regions (Krayot is not primary). */
export const PRIMARY_REGION_IDS = ["north", "sharon", "center", "south", "jerusalem-area"] as const;
export type PrimaryRegionId = (typeof PRIMARY_REGION_IDS)[number];

/** Sub-region pages (region URL, parent = primary region). */
export const SUB_REGION_IDS = ["krayot"] as const;
export type SubRegionId = (typeof SUB_REGION_IDS)[number];

/**
 * Future Krayot-area entity slugs — no routes until approved; do not link in nav.
 * `kiryat-haim` = Haifa neighborhood / service area, not a standalone city page.
 */
export const KRAYOT_FUTURE_SETTLEMENT_IDS = [
  "kiryat-ata",
  "kiryat-motzkin",
  "kiryat-bialik",
  "kiryat-yam",
  "kiryat-haim",
] as const;

export type GeographyEntityKind = "hub" | "primaryRegion" | "subRegion" | "city";

export type LocationGeographyNode = {
  id: string;
  kind: GeographyEntityKind;
  /** Hebrew label for breadcrumb / schema (locale wiring in builders). */
  labelHe: string;
  labelEn: string;
  pathHe?: string;
  pathEn?: string;
};

export type LocationGeographyContext = {
  country: LocationGeographyNode;
  primaryRegion?: LocationGeographyNode;
  subRegion?: LocationGeographyNode;
  /** Present on city / settlement pages. */
  city?: LocationGeographyNode;
};

const COUNTRY: LocationGeographyNode = {
  id: "israel",
  kind: "hub",
  labelHe: "ישראל",
  labelEn: "Israel",
};

const PRIMARY_LABELS: Record<PrimaryRegionId, { he: string; en: string; routeId: string }> = {
  north: { he: "צפון", en: "North", routeId: "north" },
  sharon: { he: "שרון", en: "Sharon", routeId: "sharon" },
  center: { he: "מרכז", en: "Center", routeId: "center" },
  south: { he: "דרום", en: "South", routeId: "south" },
  "jerusalem-area": {
    he: "ירושלים והסביבה",
    en: "Jerusalem and area",
    routeId: "jerusalem-area",
  },
};

function nodeFromRoute(
  id: string,
  kind: GeographyEntityKind,
  labelHe: string,
  labelEn: string,
): LocationGeographyNode {
  const route = locationRouteById(id);
  return {
    id,
    kind,
    labelHe,
    labelEn,
    pathHe: route?.he,
    pathEn: route?.en,
  };
}

/** Primary region assignment per location entity id (excl. hub). */
const PRIMARY_REGION_BY_ENTITY: Record<string, PrimaryRegionId> = {
  north: "north",
  sharon: "sharon",
  center: "center",
  south: "south",
  jerusalem: "jerusalem-area",
  "jerusalem-area": "jerusalem-area",
  karmiel: "north",
  haifa: "north",
  akko: "north",
  afula: "north",
  krayot: "north",
  netanya: "sharon",
  hadera: "sharon",
  herzliya: "sharon",
  "kfar-saba": "sharon",
  raanana: "sharon",
  "tel-aviv": "center",
  "ramat-gan": "center",
  "petah-tikva": "center",
  "rishon-lezion": "center",
  holon: "center",
  "bat-yam": "center",
  "beer-sheva": "south",
  ashdod: "south",
  ashkelon: "south",
};

/** Krayot remains its own regional URL; logically nested under North. */
const SUB_REGION_BY_ENTITY: Partial<Record<string, SubRegionId>> = {
  krayot: "krayot",
};

/**
 * Future: entities published under Krayot sub-region (breadcrumb: Hub → North → Krayot → city).
 * Empty until routes exist — IDs documented for rollout planning only.
 */
export const ENTITIES_UNDER_KRAYOT_SUBREGION = new Set<string>(KRAYOT_FUTURE_SETTLEMENT_IDS);

export function getLocationGeography(entityId: string): LocationGeographyContext | null {
  const primaryId = PRIMARY_REGION_BY_ENTITY[entityId];
  if (!primaryId && entityId !== "hub") return null;

  const country = COUNTRY;
  const hubPath = { he: HUB_HE_PATH, en: HUB_EN_PATH };

  if (entityId === "hub") {
    return {
      country,
      city: {
        id: "hub",
        kind: "hub",
        labelHe: "אזורי פעילות",
        labelEn: "Service areas",
        pathHe: hubPath.he,
        pathEn: hubPath.en,
      },
    };
  }

  const primaryMeta = PRIMARY_LABELS[primaryId!];
  const primaryRegion = nodeFromRoute(
    primaryMeta.routeId,
    "primaryRegion",
    primaryMeta.he,
    primaryMeta.en,
  );

  const subKey = SUB_REGION_BY_ENTITY[entityId];
  const subRegion = subKey
    ? nodeFromRoute("krayot", "subRegion", "אזור הקריות", "The Krayot")
    : undefined;

  const route = locationRouteById(entityId);
  const heCopy = LOCATION_HE[entityId];
  const enCopy = LOCATION_EN[entityId];

  if (ENTITIES_UNDER_KRAYOT_SUBREGION.has(entityId)) {
    return {
      country,
      primaryRegion,
      subRegion: nodeFromRoute("krayot", "subRegion", "אזור הקריות", "The Krayot"),
      city: {
        id: entityId,
        kind: "city",
        labelHe: heCopy?.name ?? entityId,
        labelEn: enCopy?.name ?? entityId,
      },
    };
  }

  if (entityId === "krayot") {
    return {
      country,
      primaryRegion,
      subRegion: nodeFromRoute("krayot", "subRegion", "אזור הקריות", "The Krayot"),
    };
  }

  if (route?.kind === "city" && heCopy && enCopy) {
    return {
      country,
      primaryRegion,
      subRegion: subKey === undefined && ENTITIES_UNDER_KRAYOT_SUBREGION.has(entityId) ? subRegion : undefined,
      city: nodeFromRoute(entityId, "city", heCopy.name, enCopy.name),
    };
  }

  if (route?.kind === "region" && entityId === primaryMeta.routeId) {
    return { country, primaryRegion, city: primaryRegion };
  }

  return { country, primaryRegion };
}

/**
 * Breadcrumb chain for pilot / future region pages (Wave 2+ may show full chain in UI).
 * Wave 1 city pilots keep visible breadcrumbs as Hub → current page (Tel Aviv parity).
 */
export function geographyBreadcrumbItems(
  entityId: string,
  locale: Locale,
  currentPageLabel: string,
  currentPagePath: string,
): { name: string; item?: string }[] {
  const geo = getLocationGeography(entityId);
  const items: { name: string; item?: string }[] = [
    { name: locale === "he" ? "דף הבית" : "Home", item: locale === "en" ? "/en/" : "/" },
    {
      name: locale === "he" ? "אזורי פעילות" : "Service areas",
      item: locale === "en" ? HUB_EN_PATH : HUB_HE_PATH,
    },
  ];

  if (geo?.primaryRegion) {
    const path = locale === "en" ? geo.primaryRegion.pathEn : geo.primaryRegion.pathHe;
    items.push({
      name: locale === "he" ? geo.primaryRegion.labelHe : geo.primaryRegion.labelEn,
      item: path,
    });
  }

  if (entityId === "krayot" && geo?.subRegion) {
    const path = locale === "en" ? geo.subRegion.pathEn : geo.subRegion.pathHe;
    items.push({
      name: locale === "he" ? geo.subRegion.labelHe : geo.subRegion.labelEn,
      item: path,
    });
  } else if (geo?.subRegion && ENTITIES_UNDER_KRAYOT_SUBREGION.has(entityId)) {
    const path = locale === "en" ? geo.subRegion.pathEn : geo.subRegion.pathHe;
    items.push({
      name: locale === "he" ? geo.subRegion.labelHe : geo.subRegion.labelEn,
      item: path,
    });
  }

  items.push({ name: currentPageLabel, item: currentPagePath });
  return items;
}

/** Planned North nav (Wave 2+ menu — not wired in `nav.ts` until approved). */
export const FUTURE_NAV_NORTH_HE = {
  primaryRegionId: "north" as const,
  regionPageId: "north",
  cities: ["haifa", "karmiel", "akko", "afula"] as const,
  subRegion: {
    id: "krayot" as const,
    hubPageId: "krayot",
    futureSettlements: KRAYOT_FUTURE_SETTLEMENT_IDS,
  },
} as const;