import type { BusinessProfile, BusinessVisibilityLocale } from "./types";
import type { PublicProfileSearchResult } from "./search-public-profiles";

/** Generic demo public presence — not tied to a specific customer domain. */
export function mockPublicProfileSearch(
  profile: BusinessProfile,
  locale: BusinessVisibilityLocale,
): PublicProfileSearchResult {
  const note =
    locale === "en"
      ? "Mock public presence scan (no live SERP charges)."
      : "סריקת נוכחות ציבורית בדמו (ללא חיוב SERP).";
  const name = profile.businessName ?? profile.domain;
  return {
    enabled: true,
    searchRan: true,
    partial: false,
    queriesSucceeded: 2,
    queriesTotal: 2,
    failedQueries: [],
    note,
    findings: [
      {
        platform: locale === "en" ? "Business directory (sample)" : "אינדקס עסקי (דוגמה)",
        url: null,
        status: "needs_verification",
        presenceKind: "business_profile",
        sourceType: locale === "en" ? "directory" : "אינדקס",
        evidence:
          locale === "en"
            ? `Mock match for “${name}” — verify manually before relying on it.`
            : `התאמת דמו ל«${name}» — יש לאמת ידנית לפני הסתמכות.`,
      },
    ],
    externalWebMentions: [],
    possibleMatches: [
      {
        platform: locale === "en" ? "Review site (sample)" : "אתר ביקורות (דוגמה)",
        url: null,
        status: "needs_verification",
        presenceKind: "mention",
        sourceType: locale === "en" ? "reviews" : "ביקורות",
        evidence: locale === "en" ? "Mention without confirmed link to your domain (mock)." : "אזכור ללא קישור מאומת לדומיין (דמו).",
      },
    ],
  };
}