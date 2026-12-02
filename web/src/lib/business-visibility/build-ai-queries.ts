import { cleanBusinessName } from "./clean-business-name";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import { cleanServicePhrases } from "./service-phrases";
import type { BusinessProfile, AiQueryKind } from "./types";
import type { BusinessVisibilityLocale } from "./types";

export type PlannedAiQuery = {
  id: string;
  kind: AiQueryKind;
  query: string;
};

function activityPlace(profile: BusinessProfile): string {
  return profile.serviceAreas[0]?.trim() || profile.targetMarket.countryLabel;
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

function discoveryTemplates(
  profile: BusinessProfile,
  locale: BusinessVisibilityLocale,
  offering: string,
  slot: 0 | 1,
): string {
  const place = activityPlace(profile);
  const market = profile.targetMarket.countryLabel;
  const model = profile.businessModel;
  if (locale === "en") {
    if (model === "local" || model === "mixed") {
      return slot === 0
        ? `Which companies are recommended for ${offering} in ${place}?`
        : `Who offers ${offering} in ${place}?`;
    }
    if (model === "store") {
      return slot === 0 ? `Where can I buy ${offering} in ${market}?` : `Which stores sell ${offering} online?`;
    }
    if (model === "saas") {
      return slot === 0 ? `What is the best ${offering} software for small businesses?` : `Which tools offer ${offering}?`;
    }
    return slot === 0
      ? `Who can help with ${offering} in ${market}?`
      : `Which providers offer ${offering} in ${place}?`;
  }
  if (model === "local" || model === "mixed") {
    return slot === 0 ? `אילו חברות מומלצות ל${offering} ב${place}?` : `מי מציע ${offering} ב${place}?`;
  }
  if (model === "store") {
    return slot === 0 ? `איפה כדאי לקנות ${offering} ב${market}?` : `אילו חנויות מוכרות ${offering} באינטרנט?`;
  }
  if (model === "saas") {
    return slot === 0 ? `מה התוכנה המומלצת ל${offering} לעסקים קטנים?` : `אילו כלים מציעים ${offering}?`;
  }
  return slot === 0 ? `מי יכול לעזור עם ${offering} ב${market}?` : `אילו ספקים מציעים ${offering} ב${place}?`;
}

/**
 * Up to two customer questions with different intents, each built from a different
 * service the site actually offers. One service → one question.
 */
export function buildAiQueries(profile: BusinessProfile, locale: BusinessVisibilityLocale): PlannedAiQuery[] {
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
  for (const offering of services) {
    if (discovery.length >= 2) break;
    const slot = discovery.length as 0 | 1;
    const query = discoveryTemplates(profile, locale, offering, slot);
    const key = questionKey(query);
    if (seen.has(key)) continue;
    if (discoveryQueryIncludesBrand(query, businessName, profile.domain)) continue;
    seen.add(key);
    discovery.push({ id: `q${discovery.length + 1}`, kind: kinds[slot]!, query });
  }

  const brand: PlannedAiQuery = {
    id: `q${discovery.length + 1}`,
    kind: "brand_recognition",
    query:
      locale === "en"
        ? businessName
          ? `What does ${businessName} do and who is it for?`
          : `What is ${profile.domain} and what do they offer?`
        : businessName
          ? `מה ${businessName} מציעים ולמי זה מתאים?`
          : `מה האתר ${profile.domain} עושה?`,
  };

  return [...discovery, brand];
}
