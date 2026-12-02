import type { BusinessProfile, AiQueryKind } from "./types";
import type { BusinessVisibilityLocale } from "./types";

export type PlannedAiQuery = {
  id: string;
  kind: AiQueryKind;
  query: string;
};

function primaryOffering(profile: BusinessProfile): string {
  for (const o of profile.offerings) {
    const t = o.trim();
    if (t.length < 3) continue;
    if (profile.businessName && t.includes(profile.businessName)) continue;
    if (t.length > 70) continue;
    return t;
  }
  return profile.offerings[0]?.trim() ?? "שירות";
}

function activityPlace(profile: BusinessProfile, locale: BusinessVisibilityLocale): string {
  const area = profile.serviceAreas[0]?.trim();
  if (area) return area;
  return profile.targetMarket.countryLabel;
}

export function buildAiQueries(profile: BusinessProfile, locale: BusinessVisibilityLocale): PlannedAiQuery[] {
  const offering = primaryOffering(profile);
  const market = profile.targetMarket.countryLabel;
  const place = activityPlace(profile, locale);

  if (locale === "en") {
    return [
      {
        id: "q1",
        kind: "discovery_problem",
        query:
          profile.businessModel === "local"
            ? `best ${offering} in ${place}`
            : profile.businessModel === "store"
              ? `where to buy ${offering} in ${market}`
              : profile.businessModel === "saas"
                ? `${offering} software for small business`
                : `who can help with ${offering} in ${market}`,
      },
      {
        id: "q2",
        kind: "discovery_commercial",
        query:
          profile.businessModel === "local"
            ? `Which companies are recommended for ${offering} in ${place}?`
            : profile.businessModel === "store"
              ? `${offering} price comparison ${market}`
              : profile.businessModel === "saas"
                ? `${offering} pricing and alternatives`
                : `compare ${offering} providers ${place}`,
      },
      {
        id: "q3",
        kind: "brand_recognition",
        query: profile.businessName
          ? `what does ${profile.businessName} do and who is it for`
          : `what is ${profile.domain} and what do they offer`,
      },
    ];
  }

  return [
    {
      id: "q1",
      kind: "discovery_problem",
      query:
        profile.businessModel === "local"
          ? `שירות ${offering} ב${place}`
          : profile.businessModel === "store"
            ? `איפה קונים ${offering} ב${market}`
            : profile.businessModel === "saas"
              ? `תוכנה ל${offering} לעסקים קטנים`
              : `מי עושה ${offering} ב${market}`,
    },
    {
      id: "q2",
      kind: "discovery_commercial",
      query:
        profile.businessModel === "local"
          ? `אילו חברות מומלצות ל${offering} ב${place}?`
          : profile.businessModel === "store"
            ? `השוואת מחירים ${offering} ${market}`
            : profile.businessModel === "saas"
              ? `מחיר וחלופות ל${offering}`
              : `השוואה בין ספקי ${offering} ב${place}`,
    },
    {
      id: "q3",
      kind: "brand_recognition",
      query: profile.businessName
        ? `מה ${profile.businessName} מציעים ולמי זה מתאים`
        : `מה האתר ${profile.domain} עושה`,
    },
  ];
}