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
          ? `The business appeared in ${mentionCount} of ${total} OpenAI answers checked`
          : `The business did not appear in ${total} OpenAI answers we could verify`
      : total === 0
        ? "לא אומתו תשובות גילוי בבדיקה הזו"
        : mentionCount > 0
          ? `העסק הוזכר ב־${mentionCount} מתוך ${total} תשובות OpenAI שנבדקו`
          : `העסק לא הוזכר ב־${total} תשובות OpenAI שנבדקו`;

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

function ignorableCitationUrl(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    if (/^(google|googleusercontent)\.com$/i.test(host)) return true;
    const bare = domain.replace(/^www\./i, "").toLowerCase();
    return host === bare || host.endsWith(`.${bare}`);
  } catch {
    return false;
  }
}

export function detectNameConfusion(input: {
  locale: BusinessVisibilityLocale;
  domain: string;
  aiQueries: AiQueryResult[];
}): string | null {
  const discovery = input.aiQueries.filter((r) => r.kind !== "brand_recognition");
  for (const row of discovery) {
    if (row.verdict !== "competitor_cited" || row.businessMentioned) continue;
    const foreign = row.citations.find((c) => !ignorableCitationUrl(c.url, input.domain));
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
  profile: Pick<BusinessProfile, "offerings">;
  ai: AiDiscoverySummary;
  google: SearchVisibilityReport | null;
  rich: import("./types").RichResultsFinding[];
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

  const weakGoogle = input.google?.rows.find(
    (r) => !r.partialError && r.organicPosition == null,
  );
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
          ? `For “${weakGoogle.query}”: not in the top ${weakGoogle.organicDepthChecked} organic results we checked.`
          : `בביטוי «${weakGoogle.query}»: לא נמצא ב־${weakGoogle.organicDepthChecked} התוצאות האורגניות שנבדקו.`,
      pageUrl: weakGoogle.organicUrl ?? undefined,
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

  return opportunities.slice(0, 2);
}

export function buildRecommendations(
  opportunities: SearchOpportunity[],
  locale: BusinessVisibilityLocale,
): VisibilityRecommendation[] {
  return opportunities.slice(0, 2).map((opp) => ({
    title: opp.headline,
    saw: opp.evidence,
    where: opp.pageUrl ?? opp.pageOrGap,
    pageUrl: opp.pageUrl,
    action:
      locale === "en"
        ? "Pick one focused improvement and measure again in search and AI answers."
        : "לבחור שיפור אחד ממוקד ולמדוד שוב בחיפוש ובתשובות AI.",
  }));
}

export function primaryInsight(input: {
  locale: BusinessVisibilityLocale;
  ai: AiDiscoverySummary;
  opportunities: SearchOpportunity[];
  profiles: import("./types").PublicProfileFinding[];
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
  const platforms = input.profiles.filter((profile) => profile.status === "verified").map((profile) => profile.platform);
  if (platforms.length > 0) {
    return {
      headline: input.locale === "en" ? "We found profiles for your business" : "מצאנו פרופילים של העסק",
      detail: platforms.join(" · "),
    };
  }

  return {
    headline: input.locale === "en" ? "Your website check is ready" : "בדיקת האתר הושלמה",
    detail: input.locale === "en"
      ? "See what we checked and choose a service or product to focus on next."
      : "אפשר לראות מה נבדק ולבחור שירות או מוצר שתרצו לקדם.",
  };
}