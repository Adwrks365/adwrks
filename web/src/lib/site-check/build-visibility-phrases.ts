import type { BusinessProfile } from "@/lib/business-visibility/types";
import { cleanBusinessName } from "@/lib/business-visibility/clean-business-name";
import { discoveryQueryIncludesBrand } from "@/lib/business-visibility/mention-aliases";
import { cleanServicePhrases, isOutboundAreaPhrase } from "@/lib/business-visibility/service-phrases";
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

function normalizeKey(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

function passesPhraseFilters(text: string): boolean {
  const t = text.trim();
  if (t.length < 3 || t.length > 72) return false;
  if (YEAR_IN_PHRASE.test(t)) return false;
  if (ARTICLE_TITLE_HINT.test(t) && (t.split(/\s+/).length >= 9 || /מדריך|guide|איך ל|how to/i.test(t))) {
    return false;
  }
  return true;
}

function slotLabel(slot: PhraseSlot, locale: SiteCheckLocale): string {
  if (locale === "en") {
    return slot === "core"
      ? "Core phrase"
      : slot === "commercial"
        ? "Comparison or booking intent"
        : "Specific service or product";
  }
  return slot === "core"
    ? "ביטוי מרכזי"
    : slot === "commercial"
      ? "כוונת השוואה או הזמנה"
      : "שירות או מוצר ספציפי";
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

function buildCore(
  profile: BusinessProfile,
  locale: SiteCheckLocale,
  fromSite: string[],
  businessName: string | null,
  domain: string,
): string | null {
  const services = nonBrandOfferings(profile, businessName, domain);
  const offering = services[0];
  const area = profile.serviceAreas[0]?.trim();
  const isLocal = profile.businessModel === "local" || profile.businessModel === "mixed";

  if (isLocal && offering && area) {
    return locale === "en" ? `${offering} ${area}` : `${offering} ב${area}`;
  }
  if (offering && area) {
    return locale === "en" ? `${offering} ${area}` : `${offering} ב${area}`;
  }
  if (offering) {
    const market = profile.targetMarket.countryLabel;
    return locale === "en" ? `${offering} ${market}` : `${offering} ב${market}`;
  }
  if (fromSite[0] && passesPhraseFilters(fromSite[0])) return fromSite[0];
  return fromSite[0] ?? null;
}

function buildCommercial(
  profile: BusinessProfile,
  locale: SiteCheckLocale,
  core: string | null,
  businessName: string | null,
  domain: string,
): string | null {
  const offering =
    nonBrandOfferings(profile, businessName, domain)[0]?.trim() || core?.split(" ").slice(0, 3).join(" ");
  const area = profile.serviceAreas[0]?.trim() || profile.targetMarket.countryLabel;
  if (!offering) return null;

  if (profile.businessModel === "local" || profile.businessModel === "mixed") {
    return locale === "en"
      ? `recommended ${offering} companies ${area}`
      : `חברות ${offering} מומלצות ב${area}`;
  }
  if (profile.businessModel === "store") {
    return locale === "en" ? `where to buy ${offering} online` : `איפה קונים ${offering} באינטרנט`;
  }
  if (profile.businessModel === "saas") {
    return locale === "en" ? `best ${offering} software` : `תוכנת ${offering} מומלצת`;
  }
  return locale === "en" ? `compare ${offering} providers ${area}` : `השוואת ספקי ${offering} ב${area}`;
}

function buildSpecific(
  profile: BusinessProfile,
  locale: SiteCheckLocale,
  fromSite: string[],
  core: string | null,
  businessName: string | null,
  domain: string,
): string | null {
  const secondSite = fromSite.find((p) => p && normalizeKey(p) !== normalizeKey(core ?? ""));
  if (secondSite && passesPhraseFilters(secondSite)) return secondSite;

  const specificOffering = nonBrandOfferings(profile, businessName, domain)[1]?.trim();
  const area = profile.serviceAreas[0]?.trim();
  if (!specificOffering) return null;

  if (profile.businessModel === "store") {
    return locale === "en" ? `${specificOffering} price` : `מחיר ${specificOffering}`;
  }
  if (area) {
    return locale === "en" ? `${specificOffering} ${area}` : `${specificOffering} ב${area}`;
  }
  return specificOffering;
}

/** Three editable phrases aligned to business model and scanned pages. */
export function buildVisibilityPhrases(input: {
  pages: readonly AnalyzablePage[];
  siteKind: SiteKind;
  locale: SiteCheckLocale;
  profile: BusinessProfile;
}): VisibilityPhraseSuggestion[] {
  const businessName = cleanBusinessName(input.profile.businessName);
  const areas = input.profile.serviceAreas;
  const services = cleanServicePhrases({
    offerings: input.profile.offerings,
    businessName,
    domain: input.profile.domain,
    serviceAreas: areas,
  });
  const profile: BusinessProfile = {
    ...input.profile,
    offerings: services.length > 0 ? services : input.profile.offerings,
  };
  const fromSite = suggestSearchPhrases(input.pages, input.siteKind, input.locale)
    .map((p) => p.text.trim())
    .filter(passesPhraseFilters)
    .filter((p) => !isOutboundAreaPhrase(p, areas))
    .filter((p) => !discoveryQueryIncludesBrand(p, businessName, input.profile.domain))
    .filter((p) => input.profile.businessModel !== "local" || areas.length === 0 || areas.some((a) => p.includes(a)));

  const used = new Set<string>();
  const take = (text: string | null, slot: PhraseSlot, source: string): VisibilityPhraseSuggestion | null => {
    if (!text || !passesPhraseFilters(text)) return null;
    const key = normalizeKey(text);
    if (used.has(key)) return null;
    used.add(key);
    return { text: text.trim(), source, slot, label: slotLabel(slot, input.locale) };
  };

  const core = buildCore(profile, input.locale, fromSite, businessName, input.profile.domain);
  const commercial = buildCommercial(profile, input.locale, core, businessName, input.profile.domain);
  const specific = buildSpecific(profile, input.locale, fromSite, core, businessName, input.profile.domain);

  const rows: VisibilityPhraseSuggestion[] = [];
  const coreRow = take(
    core,
    "core",
    input.locale === "en" ? "Inferred from homepage and services" : "מזוהה מדף הבית והשירותים",
  );
  if (coreRow) rows.push(coreRow);

  const commercialRow = take(
    commercial,
    "commercial",
    input.locale === "en" ? "Typical comparison or booking query" : "שאילתת השוואה או הזמנה אופיינית",
  );
  if (commercialRow) rows.push(commercialRow);

  const specificRow = take(
    specific,
    "specific",
    input.locale === "en" ? "Narrow service or product query" : "שאילתה צרה לשירות או מוצר",
  );
  if (specificRow) rows.push(specificRow);

  while (rows.length < 3 && fromSite.length > 0) {
    const next = fromSite.shift();
    if (!next) break;
    const slot: PhraseSlot = rows.length === 0 ? "core" : rows.length === 1 ? "commercial" : "specific";
    const row = take(next, slot, input.locale === "en" ? "From site content" : "מתוכן האתר");
    if (row) rows.push(row);
  }

  return rows.slice(0, 3);
}