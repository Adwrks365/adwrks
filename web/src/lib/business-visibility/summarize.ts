import type {
  AiBrandSummary,
  AiDiscoverySummary,
  AiQueryResult,
  BusinessProfile,
  BusinessVisibilityLocale,
  SearchOpportunity,
  VisibilityRecommendation,
} from "./types";
import type { SearchVisibilityReport } from "@/lib/search-visibility/types";

export function summarizeAiDiscovery(
  rows: AiQueryResult[],
  locale: BusinessVisibilityLocale,
): AiDiscoverySummary {
  const discovery = rows.filter((r) => r.kind !== "brand_recognition");
  const answered = discovery.filter((r) => r.businessMentioned !== null);
  const mentionCount = answered.filter((r) => r.businessMentioned === true).length;
  const siteCitedCount = answered.filter((r) => r.officialSiteCited === true).length;
  const total = answered.length;
  const unverifiedCount = discovery.length - answered.length;

  const headline =
    locale === "en"
      ? total === 0
        ? "Discovery answers could not be verified in this check"
        : mentionCount > 0
          ? `The business appeared in ${mentionCount} of ${total} discovery answers`
          : `The business did not appear in ${total} discovery answers we could verify`
      : total === 0
        ? "לא אומתו תשובות גילוי בבדיקה הזו"
        : mentionCount > 0
          ? `העסק הוזכר ב־${mentionCount} מתוך ${total} תשובות גילוי`
          : `העסק לא הוזכר ב־${total} תשובות גילוי שאומתו`;

  const detail =
    locale === "en"
      ? siteCitedCount > 0
        ? `Official website cited in ${siteCitedCount} discovery answer(s).`
        : "After the brand name appears in a question, it is not counted toward discovery."
      : siteCitedCount > 0
        ? `האתר הרשמי צוטט ב־${siteCitedCount} תשובות גילוי.`
        : "אחרי שהשם כבר הופיע בשאלה — זה לא נספר במדד הגילוי.";

  const detailExtra =
    unverifiedCount > 0
      ? locale === "en"
        ? ` ${unverifiedCount} answer(s) could not be verified — not counted as “missing”.`
        : ` ${unverifiedCount} תשובות לא אומתו — לא נספרו כ«לא הופיע».`
      : "";

  return {
    answersReceived: total,
    mentionCount,
    siteCitedCount,
    headline,
    detail: detail + detailExtra,
  };
}

export function detectNameConfusion(input: {
  locale: BusinessVisibilityLocale;
  domain: string;
  aiQueries: AiQueryResult[];
}): string | null {
  const discovery = input.aiQueries.filter((r) => r.kind !== "brand_recognition");
  for (const row of discovery) {
    if (row.verdict !== "competitor_cited" || row.businessMentioned) continue;
    const foreign = row.citations.find((c) => !c.url.includes(input.domain));
    if (foreign) {
      return input.locale === "en"
        ? `Another business appeared in a discovery answer for this market (${foreign.title}). We only flag this when it showed up in the checked query.`
        : `בתשובת גילוי בשוק שנבדק הופיע עסק אחר (${foreign.title}). מוצג רק כי הוא הופיע בפועל בבדיקה.`;
    }
  }
  return null;
}

export function summarizeAiBrand(
  rows: AiQueryResult[],
  locale: BusinessVisibilityLocale,
): AiBrandSummary {
  const brand = rows.find((r) => r.kind === "brand_recognition");
  if (!brand || brand.businessMentioned === null) {
    return {
      checked: false,
      recognized: null,
      accurateDescription: null,
      headline: locale === "en" ? "Brand recognition check" : "בדיקת זיהוי לפי שם",
      detail: locale === "en" ? "Could not verify in this check." : "לא ניתן לאמת בבדיקה הזו.",
    };
  }
  return {
    checked: true,
    recognized: brand.businessMentioned,
    accurateDescription: brand.businessMentioned,
    headline:
      locale === "en"
        ? brand.businessMentioned
          ? "The model recognized the business by name"
          : "The model did not clearly recognize the business"
        : brand.businessMentioned
          ? "המודל זיהה את העסק לפי השם"
          : "המודל לא זיהה בבירור את העסק",
    detail: brand.summary.slice(0, 280),
  };
}

export function buildOpportunities(input: {
  locale: BusinessVisibilityLocale;
  profile: BusinessProfile;
  ai: AiDiscoverySummary;
  google: SearchVisibilityReport | null;
  rich: import("./types").RichResultsFinding[];
  profiles: import("./types").PublicProfileFinding[];
}): SearchOpportunity[] {
  const opportunities: SearchOpportunity[] = [];
  const locale = input.locale;

  if (input.ai.answersReceived > 0 && input.ai.mentionCount === 0) {
    opportunities.push({
      headline: locale === "en" ? "Invisible in problem-first AI answers" : "לא מופיעים בתשובות גילוי ב־AI",
      customerIntent: locale === "en" ? "Customers ask for a solution before a brand" : "לקוחות מחפשים פתרון לפני שם מותג",
      pageOrGap:
        locale === "en"
          ? `Strengthen a service page about: ${input.profile.offerings[0] ?? "core offer"}`
          : `לחזק עמוד שירות על: ${input.profile.offerings[0] ?? "ההיצע העיקרי"}`,
      evidence: input.ai.headline,
    });
  }

  const weakGoogle = input.google?.rows.find((r) => r.organicPosition == null);
  if (weakGoogle) {
    opportunities.push({
      headline: locale === "en" ? "Google visibility gap" : "פער בנראות בגוגל",
      customerIntent: weakGoogle.query,
      pageOrGap:
        locale === "en"
          ? "Improve the page that should answer this query"
          : "לשפר את העמוד שאמור לענות על השאילתה",
      evidence:
        locale === "en"
          ? `Not in top ${weakGoogle.organicDepthChecked} organic results`
          : `לא ב־${weakGoogle.organicDepthChecked} התוצאות האורגניות שנבדקו`,
    });
  }

  const richGap = input.rich.find((r) => r.status === "opportunity");
  if (richGap) {
    opportunities.push({
      headline: locale === "en" ? "Rich results opportunity" : "הזדמנות לתוצאה עשירה",
      customerIntent: locale === "en" ? "Product or local search" : "חיפוש מקומי או מוצר",
      pageOrGap: richGap.pageUrl,
      evidence: richGap.detail,
      pageUrl: richGap.pageUrl,
    });
  }

  const missingProfile = input.profiles.find((p) => p.status === "not_found");
  if (missingProfile && opportunities.length < 3) {
    opportunities.push({
      headline:
        locale === "en"
          ? `Missing ${missingProfile.platform} profile`
          : `פרופיל ${missingProfile.platform} לא אותר`,
      customerIntent: locale === "en" ? "Off-site discovery" : "גילוי מחוץ לאתר",
      pageOrGap: locale === "en" ? "Link a verified profile from the website" : "לקשר פרופיל מאומת מהאתר",
      evidence: missingProfile.evidence,
    });
  }

  return opportunities.slice(0, 3);
}

export function buildRecommendations(
  opportunities: SearchOpportunity[],
  locale: BusinessVisibilityLocale,
): VisibilityRecommendation[] {
  return opportunities.slice(0, 3).map((opp) => ({
    title: opp.headline,
    saw: opp.evidence,
    where: opp.pageOrGap,
    action:
      locale === "en"
        ? "Pick one focused improvement and measure again in search and AI answers."
        : "לבחור שיפור אחד ממוקד ולמדוד שוב בחיפוש ובתשובות AI.",
  }));
}

export function primaryInsight(input: {
  locale: BusinessVisibilityLocale;
  profile: BusinessProfile;
  ai: AiDiscoverySummary;
  opportunities: SearchOpportunity[];
}): { headline: string; detail: string } {
  if (input.opportunities[0]) {
    return { headline: input.opportunities[0].headline, detail: input.opportunities[0].evidence };
  }
  if (input.ai.mentionCount > 0) {
    return {
      headline:
        input.locale === "en"
          ? "Customers can find you in some AI discovery answers"
          : "לקוחות יכולים למצוא אתכם בחלק מתשובות ה־AI",
      detail: input.ai.headline,
    };
  }
  return {
    headline:
      input.locale === "en"
        ? "Next step: strengthen visibility for your core offer"
        : "הצעד הבא: לחזק נראות עבור ההיצע המרכזי",
    detail:
      input.locale === "en"
        ? `Market checked: ${input.profile.targetMarket.label}`
        : `שוק שנבדק: ${input.profile.targetMarket.label}`,
  };
}