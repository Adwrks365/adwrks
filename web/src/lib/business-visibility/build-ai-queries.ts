import { cleanBusinessName } from "./clean-business-name";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { cleanServicePhrases } from "./service-phrases";
import type { SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";
import type { BusinessProfile, AiQueryKind } from "./types";
import type { BusinessVisibilityLocale } from "./types";

export type PlannedAiQuery = {
  id: string;
  kind: AiQueryKind;
  query: string;
};

function isNationwideProfile(profile: BusinessProfile): boolean {
  if (profile.businessModel === "services" || profile.businessModel === "saas") return true;
  if (profile.serviceAreas.length === 0) return true;
  return profile.serviceAreas.every((a) => /ישראל|israel|כל הארץ|nationwide|countrywide/i.test(a.trim()));
}

function activityPlace(profile: BusinessProfile): string {
  if (isNationwideProfile(profile)) return profile.targetMarket.countryLabel;
  const area = profile.serviceAreas.find((a) => {
    const t = a.trim();
    return t && !/ישראל|israel|כל הארץ/i.test(t);
  });
  return area?.trim() ?? profile.physicalLocation?.trim() ?? profile.targetMarket.countryLabel;
}

export function brandRecognitionPlace(profile: BusinessProfile): string {
  return activityPlace(profile);
}

export function webSearchUserLocation(
  profile: BusinessProfile,
  searchLocation?: SearchLocationSelection,
): {
  type: "approximate";
  country: string;
  city?: string;
  region?: string;
} {
  const country = profile.targetMarket.countryCode.slice(0, 2).toUpperCase();
  const loc: { type: "approximate"; country: string; city?: string; region?: string } = {
    type: "approximate",
    country,
  };
  if (searchLocation?.granularity === "city") {
    loc.city = searchLocation.cityLabel;
    loc.region = searchLocation.cityLabel;
    return loc;
  }
  if (!isNationwideProfile(profile)) {
    const city = activityPlace(profile);
    if (city && city !== profile.targetMarket.countryLabel) {
      loc.city = city;
      loc.region = city;
    }
  }
  return loc;
}

/** Same question for measurement purposes: "איזה חברות…" ≈ "אילו חברות…". */
export function questionKey(query: string): string {
  return query
    .toLowerCase()
    .replace(/[?!.,"'״׳]/g, " ")
    .replace(/(^|\s)איזה(?=\s)/g, "$1אילו")
    .replace(/(^|\s)which(?=\s)/g, "$1what")
    .replace(/\s+/g, " ")
    .trim();
}

function asCustomerQuestion(phrase: string, locale: BusinessVisibilityLocale): string {
  const t = phrase.replace(/\s+/g, " ").trim();
  if (!t) return t;
  if (/[?؟]$/.test(t)) return t;
  if (locale === "en") {
    if (/^(how|what|where|which|who|when)\b/i.test(t)) return `${t}?`;
    return `Where can I find ${t}?`;
  }
  if (/^(איך|מה|איפה|מי|האם)\b/.test(t)) return `${t}?`;
  return `איפה אפשר למצוא ${t}?`;
}

function naturalFallbackQuestion(
  profile: BusinessProfile,
  locale: BusinessVisibilityLocale,
  offering: string,
  slot: 0 | 1,
): string {
  const place = activityPlace(profile);
  const model = profile.businessModel;
  if (locale === "en") {
    if (model === "local" || model === "mixed") {
      return slot === 0 ? `How much does ${offering} cost in ${place}?` : `${offering} ${place}`;
    }
    if (model === "store") return slot === 0 ? `${offering} online` : `buy ${offering}`;
    if (model === "saas") return slot === 0 ? `${offering} software` : `tools for ${offering}`;
    return slot === 0 ? `${offering} ${place}` : `hire ${offering} ${place}`;
  }
  if (model === "local" || model === "mixed") {
    return slot === 0 ? `כמה עולה ${offering} ב${place}?` : `${offering} ב${place}`;
  }
  if (model === "store") return slot === 0 ? `${offering} לקנייה באינטרנט` : `קניית ${offering}`;
  if (model === "saas") return slot === 0 ? `תוכנת ${offering}` : `כלים ל${offering}`;
  return slot === 0 ? `${offering} ב${place}` : `${offering} בעסקים קטנים`;
}

/**
 * Up to two customer discovery questions from user-approved phrases, then services, then templates.
 * Brand question always last (with web search in runner).
 */
export function buildAiQueries(
  profile: BusinessProfile,
  locale: BusinessVisibilityLocale,
  userPhrases?: readonly string[],
): PlannedAiQuery[] {
  const businessName = cleanBusinessName(profile.businessName);
  const services = cleanServicePhrases({
    offerings: profile.offerings,
    businessName,
    domain: profile.domain,
    serviceAreas: profile.serviceAreas,
  });

  const discovery: PlannedAiQuery[] = [];
  const seen = new Set<string>();
  const kinds: AiQueryKind[] = ["discovery_problem", "discovery_commercial"];

  const tryAdd = (raw: string, kind: AiQueryKind) => {
    const query = asCustomerQuestion(raw, locale);
    const key = questionKey(query);
    if (!query || seen.has(key)) return;
    if (discoveryQueryIncludesBrand(query, businessName, profile.domain)) return;
    seen.add(key);
    discovery.push({ id: `q${discovery.length + 1}`, kind, query });
  };

  for (const phrase of (userPhrases ?? []).map((p) => p.trim()).filter(Boolean)) {
    if (discovery.length >= 2) break;
    tryAdd(phrase, kinds[discovery.length]!);
  }

  for (const offering of services) {
    if (discovery.length >= 2) break;
    tryAdd(naturalFallbackQuestion(profile, locale, offering, discovery.length as 0 | 1), kinds[discovery.length]!);
  }

  const displayName = businessName ?? profile.domain.replace(/^www\./, "");
  const brandPlace = brandRecognitionPlace(profile);
  const brandQuery =
    locale === "en"
      ? displayName
        ? `What does the business "${displayName}" offer, where do they operate (${brandPlace}), and who is it for?`
        : `What kind of business operates in ${brandPlace} with the name on their site, and who is it for?`
      : displayName
        ? `מה העסק "${displayName}" מציע, באילו אזורים ב${brandPlace} הוא פועל ולמי השירות מתאים?`
        : `איזה סוג עסק פועל ב${brandPlace} לפי מה שמופיע באתר, ולמי זה מתאים?`;

  const brand: PlannedAiQuery = {
    id: `q${discovery.length + 1}`,
    kind: "brand_recognition",
    query: brandQuery,
  };

  return [...discovery, brand];
}