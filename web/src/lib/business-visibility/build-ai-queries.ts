import type { BusinessProfile, AiQueryKind } from "./types";
import type { BusinessVisibilityLocale } from "./types";

export type PlannedAiQuery = {
  id: string;
  kind: AiQueryKind;
  query: string;
};

function primaryOffering(profile: BusinessProfile): string {
  return profile.offerings[0] ?? profile.businessName ?? profile.domain;
}

export function buildAiQueries(profile: BusinessProfile, locale: BusinessVisibilityLocale): PlannedAiQuery[] {
  const offering = primaryOffering(profile);
  const market = profile.targetMarket.countryLabel;

  if (locale === "en") {
    return [
      {
        id: "q1",
        kind: "discovery_problem",
        query:
          profile.businessModel === "local"
            ? `best ${offering} service in ${market}`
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
          profile.businessModel === "store"
            ? `${offering} price comparison ${market}`
            : profile.businessModel === "saas"
              ? `${offering} pricing and alternatives`
              : `compare ${offering} providers ${market}`,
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
          ? `שירות ${offering} ב${market}`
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
        profile.businessModel === "store"
          ? `השוואת מחירים ${offering} ${market}`
          : profile.businessModel === "saas"
            ? `מחיר וחלופות ל${offering}`
            : `השוואה בין ספקי ${offering} ב${market}`,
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