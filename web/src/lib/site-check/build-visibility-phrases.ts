import type { BusinessProfile } from "@/lib/business-visibility/types";
import { cleanBusinessName } from "@/lib/business-visibility/clean-business-name";
import { discoveryQueryIncludesBrand } from "@/lib/business-visibility/mention-aliases";
import { isServiceCandidate } from "@/lib/business-visibility/service-candidates";
import {
  cleanServicePhrases,
  COMMON_AREAS_HE,
  isOutboundAreaPhrase,
  servicesForDisplay,
} from "@/lib/business-visibility/service-phrases";
import { isGenericAgencyOffering } from "@/lib/business-visibility/content-offerings";
import { looksLikeServiceFragment } from "@/lib/business-visibility/business-name-quality";
import {
  isSemanticallyRedundantPhrase,
  orderByCoreService,
  sharesServiceFamily,
} from "./core-phrase-variations";
import { suggestSearchPhrases } from "./search-phrase-suggest";
import type { AnalyzablePage } from "./findings";
import type { SiteKind } from "./site-kind";
import type { SiteCheckLocale, SuggestedSearchPhrase } from "./types";

export type PhraseSlot = "core" | "commercial" | "specific";

export type VisibilityPhraseSuggestion = SuggestedSearchPhrase & {
  slot: PhraseSlot;
  label: string;
};

const YEAR_IN_PHRASE = /\b20[1-3]\d\b/;
const ARTICLE_TITLE_HINT = /.{55,}/;
const SYNTHETIC_QUERY =
  /^(?:חברות|השוואת\s+ספקי|אילו\s+חברות|recommended|compare|where\s+to\s+buy|best\s+.+\s+software)\b/i;

function normalizeKey(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

function passesPhraseFilters(text: string): boolean {
  const t = text.trim();
  if (t.length < 3 || t.length > 72) return false;
  if ((t.match(/,/g) ?? []).length >= 2) return false;
  if (YEAR_IN_PHRASE.test(t)) return false;
  if (SYNTHETIC_QUERY.test(t)) return false;
  if (ARTICLE_TITLE_HINT.test(t) && (t.split(/\s+/).length >= 9 || /מדריך|guide|איך ל|how to/i.test(t))) {
    return false;
  }
  return true;
}

function slotLabel(slot: PhraseSlot, locale: SiteCheckLocale): string {
  const index = slot === "core" ? 1 : slot === "commercial" ? 2 : 3;
  return locale === "en" ? `Search phrase ${index}` : `ביטוי חיפוש ${index}`;
}

function sanitizeMarketingPhrase(text: string): string | null {
  const t = text.replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (/^(?:ה)?(?:שירותים|טיפולים|מוצרים|הטיפולים|השירותים)\s+שלנו$/i.test(t)) return null;
  let s = t.replace(/\bשלנו\b/gi, "").replace(/\bour\b/gi, "").replace(/\s+/g, " ").trim();
  s = s.replace(/^[-–|,.\s]+|[-–|,.\s]+$/g, "").trim();
  return s.length >= 3 ? s : null;
}

function isCustomerSearchPhrase(text: string): boolean {
  if (isGenericAgencyOffering(text)) return false;
  if (!isServiceCandidate(text)) return false;
  if (/\bשלנו\b|\bour\b/i.test(text)) return false;
  if (/מומלצות?\s+ב/i.test(text) && /^חברות\s+/i.test(text)) return false;
  return true;
}

function nonBrandOfferings(
  profile: BusinessProfile,
  businessName: string | null,
  domain: string,
): string[] {
  return profile.offerings
    .map((o) => o.trim())
    .filter((o) => o && !discoveryQueryIncludesBrand(o, businessName, domain));
}

function areaForLocalQuery(profile: BusinessProfile): string | undefined {
  const area = (profile.physicalLocation ?? profile.serviceAreas[0])?.trim();
  if (!area) return undefined;
  const country = profile.targetMarket.countryLabel.trim();
  if (area === country || /^(ישראל|israel|כל הארץ)$/i.test(area)) return undefined;
  return area;
}

function formatLocalQuery(service: string, area: string, locale: SiteCheckLocale): string {
  return locale === "en" ? `${service} ${area}` : `${service} ב${area}`;
}

/** Cities where a broader metro phrase is a natural second query (Gush Dan / central). */
const METRO_CITY_HE = new Set([
  "רמת גן",
  "גבעתיים",
  "תל אביב",
  "חולון",
  "בת ים",
  "בני ברק",
  "פתח תקווה",
  "ראשון לציון",
]);

function metroBroadPhrase(locale: SiteCheckLocale): string {
  return locale === "en" ? "central Israel" : "במרכז";
}

const SLOT_ORDER: PhraseSlot[] = ["core", "commercial", "specific"];

/** Three editable phrases — what customers type in Google, from services/pages on the site. */
export function buildVisibilityPhrases(input: {
  pages: readonly AnalyzablePage[];
  siteKind: SiteKind;
  locale: SiteCheckLocale;
  profile: BusinessProfile;
}): VisibilityPhraseSuggestion[] {
  const businessName = cleanBusinessName(input.profile.businessName);
  const brandForLeak =
    businessName &&
    !looksLikeServiceFragment(businessName) &&
    !input.profile.verifyBusinessName
      ? businessName
      : null;
  const areas = input.profile.serviceAreas;
  const services = cleanServicePhrases({
    offerings: input.profile.offerings,
    businessName: brandForLeak,
    domain: input.profile.domain,
    serviceAreas: areas,
    locale: input.locale,
  });
  const profile: BusinessProfile = {
    ...input.profile,
    offerings: services.length > 0 ? services : input.profile.offerings,
  };
  const isLocal = profile.businessModel === "local";
  const locality = isLocal ? areaForLocalQuery(profile) : undefined;
  const fromSite = suggestSearchPhrases(input.pages, input.siteKind, input.locale)
    .map((p) => p.text.trim())
    .map((p) => sanitizeMarketingPhrase(p))
    .filter((p): p is string => Boolean(p))
    .filter(passesPhraseFilters)
    .filter(isCustomerSearchPhrase)
    .filter((p) => !isOutboundAreaPhrase(p, areas))
    .filter((p) => !discoveryQueryIncludesBrand(p, brandForLeak, input.profile.domain))
    .filter((p) => isLocal || !COMMON_AREAS_HE.some((city) => p.includes(city)))
    .filter(
      (p) =>
        !isLocal ||
        areas.length === 0 ||
        areas.some((a) => p.includes(a)) ||
        !areaForLocalQuery(profile),
    );

  const serviceBase = servicesForDisplay(
    nonBrandOfferings(profile, brandForLeak, input.profile.domain)
      .map((o) => sanitizeMarketingPhrase(o))
      .filter((o): o is string => Boolean(o))
      .filter(isCustomerSearchPhrase)
      .filter((o) => !looksLikeServiceFragment(o))
      .filter((o) => !discoveryQueryIncludesBrand(o, brandForLeak, input.profile.domain)),
  );

  const coreService = serviceBase[0] ?? "";
  const orderedServices = coreService ? orderByCoreService(serviceBase, coreService) : serviceBase;

  const queue: string[] = [];
  const pushUnique = (text: string) => {
    const key = normalizeKey(text);
    if (!passesPhraseFilters(text) || queue.some((q) => normalizeKey(q) === key)) return;
    if (isSemanticallyRedundantPhrase(text, queue)) return;
    queue.push(text.trim());
  };

  const formatForSlot = (service: string, slotIndex: number): string => {
    if (!locality) return service;
    const alreadyHasArea =
      locality.length > 0 &&
      (service.includes(locality) ||
        COMMON_AREAS_HE.some((city) => service.includes(city) && (city === locality || locality.includes(city))));
    if (alreadyHasArea) return service;
    if (slotIndex === 2 && METRO_CITY_HE.has(locality) && sharesServiceFamily(service, coreService)) {
      return input.locale === "en"
        ? `${service} ${metroBroadPhrase(input.locale)}`
        : `${service} במרכז`;
    }
    return formatLocalQuery(service, locality, input.locale);
  };

  let slotIndex = 0;
  for (const service of orderedServices) {
    if (queue.length >= 3) break;
    if (!coreService || sharesServiceFamily(service, coreService) || queue.length === 0) {
      pushUnique(formatForSlot(service, slotIndex));
      slotIndex += 1;
    }
  }

  for (const service of orderedServices) {
    if (queue.length >= 3) break;
    pushUnique(locality ? formatForSlot(service, slotIndex) : service);
    slotIndex += 1;
  }

  for (const phrase of fromSite) {
    if (coreService && !sharesServiceFamily(phrase, coreService) && queue.length >= 1 && queue.length < 3) {
      continue;
    }
    pushUnique(phrase);
  }

  const used = new Set<string>();
  const take = (text: string, slot: PhraseSlot, source: string): VisibilityPhraseSuggestion | null => {
    const key = normalizeKey(text);
    if (!passesPhraseFilters(text) || used.has(key)) return null;
    used.add(key);
    return {
      text: text.trim(),
      source,
      slot,
      label: slotLabel(slot, input.locale),
    };
  };

  const rows: VisibilityPhraseSuggestion[] = [];
  const sourceHe =
    input.locale === "en" ? "From site pages and menu" : "מתפריט האתר ועמודי שירות";
  for (let i = 0; i < Math.min(3, queue.length); i += 1) {
    const slot = SLOT_ORDER[i] ?? "specific";
    const row = take(queue[i]!, slot, sourceHe);
    if (row) rows.push(row);
  }

  return rows;
}