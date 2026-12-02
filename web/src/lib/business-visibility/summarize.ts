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
import { firstPlainSentences, stripMarkdownForDisplay } from "@/lib/display/strip-markdown";
import { discoveryQueryIncludesBrand } from "./mention-aliases";

export function summarizeAiDiscovery(
  rows: AiQueryResult[],
  locale: BusinessVisibilityLocale,
  brand?: { businessName: string | null; domain: string },
): AiDiscoverySummary {
  const discovery = rows.filter((r) => r.kind !== "brand_recognition");
  const countable =
    brand == null
      ? discovery
      : discovery.filter((r) => !discoveryQueryIncludesBrand(r.query, brand.businessName, brand.domain));
  const answered = countable.filter((r) => r.businessMentioned !== null);
  const mentionCount = answered.filter((r) => r.businessMentioned === true).length;
  const siteCitedCount = answered.filter((r) => r.officialSiteCited === true).length;
  const total = answered.length;
  const unverifiedCount = countable.filter((r) => r.businessMentioned === null).length;
  const brandInQueryCount = brand == null ? 0 : discovery.length - countable.length;

  const headline =
    locale === "en"
      ? total === 0
        ? "Discovery answers could not be verified in this check"
        : mentionCount > 0
          ? `The business appeared in ${mentionCount} of ${total} OpenAI answers checked`
          : total === 2
            ? "The business was not mentioned in the two answers we received in this run"
            : `The business did not appear in ${total} OpenAI answers we could verify`
      : total === 0
        ? "לא אומתו תשובות גילוי בבדיקה הזו"
        : mentionCount > 0
          ? `העסק הוזכר ב־${mentionCount} מתוך ${total} תשובות OpenAI שנבדקו`
          : total === 2
            ? "העסק לא הוזכר בשתי התשובות שקיבלנו בבדיקה הזו"
            : `העסק לא הוזכר ב־${total} תשובות OpenAI שנבדקו`;

  const detail =
    locale === "en"
      ? siteCitedCount > 0
        ? `Official website cited in ${siteCitedCount} discovery answer(s).`
        : "After the brand name appears in a question, it is not counted toward discovery."
      : siteCitedCount > 0
        ? `האתר הרשמי צוטט ב־${siteCitedCount} תשובות גילוי.`
        : "אחרי שהשם כבר הופיע בשאלה — זה לא נספר במדד הגילוי.";

  const detailExtra = [
    brandInQueryCount > 0
      ? locale === "en"
        ? `${brandInQueryCount} question(s) named the business and were excluded from the discovery score.`
        : `${brandInQueryCount} שאלות שכללו את שם העסק לא נספרו במדד הגילוי.`
      : "",
    unverifiedCount > 0
      ? locale === "en"
        ? `${unverifiedCount} answer(s) could not be verified — not counted as “missing”.`
        : `${unverifiedCount} תשובות לא אומתו — לא נספרו כ"לא הופיע".`
      : "",
  ]
    .filter(Boolean)
    .join(locale === "en" ? " " : " ");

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

function brandAnswerIsWeak(brand: AiQueryResult): boolean {
  if (!brand.businessMentioned) return true;
  if (brand.verdict === "unverified") return true;
  const s = brand.summary.trim();
  if (s.length < 40) return true;
  const q = brand.query.trim();
  if (q.length > 5 && s.includes(q.slice(0, Math.min(24, q.length)))) return true;
  const hasSite = brand.citations.some((c) => /https?:\/\//i.test(c.url));
  if (!hasSite && brand.officialSiteCited !== true) return true;
  return false;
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
  const weak = brandAnswerIsWeak(brand);
  return {
    checked: true,
    recognized: brand.businessMentioned && !weak,
    accurateDescription: brand.businessMentioned && !weak,
    headline:
      locale === "en"
        ? brand.businessMentioned && !weak
          ? "The model recognized the business by name"
          : "We could not verify that the answer refers to your business"
        : brand.businessMentioned && !weak
          ? "המודל זיהה את העסק לפי השם"
          : "לא הצלחנו לאמת שהתשובה מתייחסת לעסק שלכם",
    detail: firstPlainSentences(stripMarkdownForDisplay(brand.summary), 3),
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
      headline:
        locale === "en"
          ? `Strengthen how your offer shows up for: ${input.profile.offerings[0] ?? "core service"}`
          : `לחזק איך מציגים את ${input.profile.offerings[0] ?? "השירות העיקרי"} בתשובות AI`,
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
        weakGoogle.organicUrl != null
          ? locale === "en"
            ? "Open the ranking page and compare it to the phrase above"
            : "לפתוח את העמוד שמדורג ולהשוות לביטוי למעלה"
          : locale === "en"
            ? "Check which page on your site should match this phrase"
            : "לבדוק איזה עמוד באתר מתאים לביטוי",
      evidence:
        locale === "en"
          ? `For “${weakGoogle.query}”: not in the top ${weakGoogle.organicDepthChecked} organic results we checked.`
          : `בביטוי "${weakGoogle.query}": לא נמצא ב־${weakGoogle.organicDepthChecked} התוצאות האורגניות שנבדקו.`,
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
  const uniqueOpps: SearchOpportunity[] = [];
  const seenHeadline = new Set<string>();
  for (const opp of opportunities) {
    const key = opp.headline.trim();
    if (seenHeadline.has(key)) continue;
    seenHeadline.add(key);
    uniqueOpps.push(opp);
    if (uniqueOpps.length >= 2) break;
  }
  const mapped = uniqueOpps.map((opp) => ({
    title: opp.headline,
    saw: opp.evidence,
    where: opp.pageUrl ?? opp.pageOrGap,
    pageUrl: opp.pageUrl,
    action:
      opp.pageUrl != null
        ? locale === "en"
          ? "Open the page, compare it to the phrase above, and improve the heading, intro, and proof customers expect."
          : "לפתוח את העמוד, להשוות לביטוי למעלה, ולשפר כותרת, פתיח והוכחה שהלקוח מחפש."
        : locale === "en"
          ? opp.pageOrGap
          : opp.pageOrGap,
  }));
  if (mapped.length > 0) return mapped;
  return [
    {
      title: locale === "en" ? "Manual follow-up recommended" : "בדיקה ידנית מומלצת",
      saw:
        locale === "en"
          ? "Not enough automated signal for a specific page fix."
          : "אין מספיק ראיה אוטומטית לתיקון עמוד ממוקד.",
      where:
        locale === "en"
          ? "Search your phrases in mobile Google and review service pages."
          : "לחפש את הביטויים בגוגל במובייל ולעבור על עמודי השירות.",
      action:
        locale === "en"
          ? "Note who ranks above you and what their pages explain that yours does not yet."
          : "לרשום מי מדורג מעליכם ומה העמודים שלהם מסבירים שעדיין חסר אצלכם.",
    },
  ];
}

export function primaryInsight(input: {
  locale: BusinessVisibilityLocale;
  ai: AiDiscoverySummary;
  opportunities: SearchOpportunity[];
  profiles: import("./types").PublicProfileFinding[];
}): { headline: string; detail: string } {
  if (input.opportunities[0]) {
    return { headline: input.opportunities[0].headline, detail: "" };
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