import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { SiteKind } from "@/lib/site-check/site-kind";
import { looksLikeServiceOrSeoHeadline } from "./business-name-headline";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";
import { serviceAreaFromCorpus } from "./business-name-from-title";
import type { BusinessModel } from "./types";
import { isNationwideProfessionalServices } from "./professional-services-scope";

const LOCAL_BUSINESS_SCHEMA =
  /LocalBusiness|BeautySalon|HairSalon|Dentist|MedicalBusiness|Restaurant|Store|HealthAndBeautyBusiness|DaySpa|NailSalon|Physician/i;

const ORG_SCHEMA = /Organization|ProfessionalService|Corporation|MarketingAgency/i;

const NATIONWIDE_COPY =
  /פריסה ארצית|בכל הארץ|כל הארץ|ארצי|שירותים בכל הארץ|לקוחות בכל הארץ|nationwide|across israel|throughout israel|all of israel|countrywide/i;

const LOCATION_PAGE_URL =
  /\/(?:ירושלים|תל[-_]?אביב|חיפה|נתניה|באר[-_]?שבע|אשדוד|הרצליה|רמת[-_]?גן|ראשון|פתח[-_]?תקווה|jerusalem|tel-?aviv|haifa|ramat-gan|netanya|modiin)(?:\/|$)/i;

export type BusinessScopeSignals = {
  businessModel: BusinessModel;
  physicalLocation: string | null;
  /** Where customers are sought — cities/regions; not a provider “checked from” list. */
  serviceAreas: string[];
  /** Broader audience hint (e.g. המרכז); UI only — search still uses one city/country. */
  audienceRegions: string[];
  areaFromStructured: boolean;
  verifyServiceAreas: boolean;
};

const GUSH_DAN_CITIES = new Set([
  "רמת גן",
  "גבעתיים",
  "תל אביב",
  "חולון",
  "בת ים",
  "בני ברק",
  "פתח תקווה",
  "ראשון לציון",
]);

function normalizeArea(area: string): string {
  return area.replace(/\s+/g, " ").trim();
}

function pushArea(area: string, out: string[]): void {
  const t = normalizeArea(area);
  if (t.length < 2 || t.length > 80 || out.includes(t)) return;
  out.push(t);
}

function localityFromStructuredHtml(html: string | undefined): {
  locality: string | null;
  nationwideSchema: boolean;
  hasLocalBusiness: boolean;
  hasOrganization: boolean;
} {
  let locality: string | null = null;
  let nationwideSchema = false;
  let hasLocalBusiness = false;
  let hasOrganization = false;
  if (!html) {
    return { locality, nationwideSchema, hasLocalBusiness, hasOrganization };
  }
  for (const node of extractJsonLdObjects(html)) {
    const types = nodeTypes(node);
    if (types.some((t) => LOCAL_BUSINESS_SCHEMA.test(t))) hasLocalBusiness = true;
    if (types.some((t) => ORG_SCHEMA.test(t))) hasOrganization = true;

    const addr = node["address"];
    if (addr && typeof addr === "object") {
      const a = addr as Record<string, unknown>;
      if (typeof a.addressLocality === "string" && !locality) {
        locality = normalizeArea(a.addressLocality);
      }
    }
    const area = node["areaServed"];
    const checkArea = (val: string) => {
      if (/ישראל|israel/i.test(val) && val.length <= 24) nationwideSchema = true;
    };
    if (typeof area === "string") checkArea(area);
    if (Array.isArray(area)) {
      for (const a of area) {
        if (typeof a === "string") checkArea(a);
        if (a && typeof a === "object" && typeof (a as { name?: string }).name === "string") {
          checkArea((a as { name: string }).name);
        }
      }
    }
  }
  return { locality, nationwideSchema, hasLocalBusiness, hasOrganization };
}

function isLocationLandingPage(page: AnalyzablePage): string | null {
  if (page.role === "home") return null;
  const title = page.parsed.title.trim();
  const h1 = page.parsed.h1[0]?.trim() ?? "";
  const headline = h1 || title;
  if (looksLikeServiceOrSeoHeadline(headline)) {
    for (const city of serviceAreaFromCorpus(headline)) return city;
  }
  if (LOCATION_PAGE_URL.test(page.url)) {
    for (const city of serviceAreaFromCorpus(`${page.url} ${title}`)) return city;
  }
  return null;
}

function primaryCityFromHome(page: AnalyzablePage | undefined): string | null {
  if (!page) return null;
  const h1 = page.parsed.h1[0]?.trim() ?? "";
  const title = page.parsed.title.trim();
  for (const source of [h1, title]) {
    if (!source || !looksLikeServiceOrSeoHeadline(source)) continue;
    const cities = serviceAreaFromCorpus(source);
    if (cities[0]) return cities[0]!;
  }
  return null;
}

function nationwideFromCorpus(text: string): boolean {
  return NATIONWIDE_COPY.test(text);
}

function saasFromOfferings(offerings: readonly string[]): boolean {
  return offerings.some((o) => /software|saas|platform|app|crm|מערכת|תוכנה|cloud/i.test(o));
}

function audienceRegionForCity(city: string): string | null {
  if (GUSH_DAN_CITIES.has(city)) return "המרכז";
  if (/חיפה|נהריה|עכו|טירה|נצרת/i.test(city)) return "הצפון";
  if (/נתניה|הרצליה|רעננה|כפר סבא|חדרה/i.test(city)) return "השרון";
  if (/ירושלים|בית שמש|מודיעין/i.test(city)) return "ירושלים והסביבה";
  return null;
}

export function inferBusinessScope(input: {
  siteKind: SiteKind;
  pages: readonly AnalyzablePage[];
  homeHtml: string | undefined;
  home: AnalyzablePage | undefined;
  offerings: readonly string[];
  corpus: string;
  defaultCountryLabel: string;
}): BusinessScopeSignals {
  const structuredHome = localityFromStructuredHtml(input.homeHtml);
  const seoLandingCities: string[] = [];
  for (const page of input.pages) {
    const city = isLocationLandingPage(page);
    if (city) pushArea(city, seoLandingCities);
  }
  const homePrimaryCity = primaryCityFromHome(input.home);
  const nationwideCopy = nationwideFromCorpus(input.corpus);
  const locationPageHeavy = seoLandingCities.length >= 2;
  const nationwideProfessional = isNationwideProfessionalServices({
    offerings: input.offerings,
    corpus: input.corpus,
    home: input.home,
  });

  if (input.siteKind === "store") {
    return {
      businessModel: "store",
      physicalLocation: structuredHome.locality,
      serviceAreas: nationwideCopy ? ["ישראל"] : [],
      audienceRegions: [],
      areaFromStructured: Boolean(structuredHome.locality),
      verifyServiceAreas: false,
    };
  }

  if (saasFromOfferings(input.offerings)) {
    return {
      businessModel: "saas",
      physicalLocation: structuredHome.locality,
      serviceAreas: [],
      audienceRegions: [],
      areaFromStructured: false,
      verifyServiceAreas: false,
    };
  }

  const visitInPerson =
    structuredHome.hasLocalBusiness &&
    Boolean(structuredHome.locality) &&
    !structuredHome.nationwideSchema;

  if (visitInPerson && structuredHome.locality) {
    const city = structuredHome.locality;
    const region = audienceRegionForCity(city);
    const areas = [city];
    const audienceRegions = region && region !== city ? [region] : [];
    return {
      businessModel: "local",
      physicalLocation: city,
      serviceAreas: areas,
      audienceRegions,
      areaFromStructured: true,
      verifyServiceAreas: false,
    };
  }

  const nationwideAgency =
    nationwideProfessional ||
    (structuredHome.hasOrganization && !structuredHome.hasLocalBusiness && locationPageHeavy) ||
    structuredHome.nationwideSchema ||
    nationwideCopy ||
    (locationPageHeavy && !homePrimaryCity) ||
    (structuredHome.hasOrganization &&
      !structuredHome.hasLocalBusiness &&
      Boolean(structuredHome.locality) &&
      !homePrimaryCity);

  if (nationwideAgency) {
    return {
      businessModel: "services",
      physicalLocation: structuredHome.locality,
      serviceAreas: [input.defaultCountryLabel],
      audienceRegions: [],
      areaFromStructured: structuredHome.nationwideSchema,
      verifyServiceAreas: Boolean(structuredHome.locality && !nationwideCopy),
    };
  }

  // On-site / mobile local service (e.g. movers): home emphasis + structured address, not SEO city grids.
  const serviceCity = homePrimaryCity ?? structuredHome.locality;
  if (serviceCity) {
    const region = audienceRegionForCity(serviceCity);
    return {
      businessModel: "local",
      physicalLocation: structuredHome.locality ?? serviceCity,
      serviceAreas: [serviceCity],
      audienceRegions: region ? [region] : [],
      areaFromStructured: Boolean(structuredHome.locality),
      verifyServiceAreas: !structuredHome.locality,
    };
  }

  return {
    businessModel: "services",
    physicalLocation: null,
    serviceAreas: [input.defaultCountryLabel],
    audienceRegions: [],
    areaFromStructured: false,
    verifyServiceAreas: false,
  };
}