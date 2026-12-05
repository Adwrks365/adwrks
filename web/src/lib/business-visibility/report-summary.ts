import type { VisibilityRow } from "@/lib/search-visibility/types";
import { organicRowState } from "@/lib/search-visibility/organic-row-label";
import { aiAnswerCountsTowardVerifiedVisibility } from "./ai-web-search-eligibility";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import type {
  AiQueryResult,
  BusinessVisibilityLocale,
  RichResultsFinding,
  VisibilityRecommendation,
  VisibilityRecommendationPriority,
} from "./types";

type L = BusinessVisibilityLocale;

function searchPlace(locationLabel: string | null | undefined): string | null {
  const city = locationLabel?.split(",")[0]?.trim();
  return city || null;
}

function heCountPhrase(n: number, all = false): string {
  if (n === 1) return "לביטוי שנבדק";
  if (n === 2) return all ? "לשני הביטויים" : "לשני הביטויים";
  if (n === 3) return all ? "לכל שלושת הביטויים" : "לשלושת הביטויים";
  return `ל־${n} הביטויים`;
}

function enCountPhrase(n: number): string {
  if (n === 1) return "the phrase checked";
  if (n === 2) return "both phrases";
  return `all ${n} phrases`;
}

/** One sentence for the report header — what Google returned in this run, scoped to the run. */
export function organicHeadline(input: {
  locale: L;
  rows: readonly VisibilityRow[] | null;
  locationLabel?: string | null;
}): string {
  const { locale } = input;
  const place = searchPlace(input.locationLabel);
  const lead = locale === "en" ? (place ? `Searching from ${place}` : "In this check") : place ? `בבדיקה מ${place}` : "בבדיקה הזו";
  if (!input.rows || input.rows.length === 0) {
    return locale === "en" ? "Google results were not available in this check." : "בדיקת גוגל לא הייתה זמינה בהרצה הזו.";
  }
  const usable = input.rows.filter((r) => {
    const s = organicRowState(r);
    return s === "found" || s === "not_found";
  });
  const unverified = input.rows.filter((r) => organicRowState(r) === "unverified").length;
  const missing = input.rows.length - usable.length - unverified;
  const found = usable.filter((r) => r.organicPosition != null);
  const best = found.reduce<number | null>((m, r) => (m == null || r.organicPosition! < m ? r.organicPosition! : m), null);

  let sentence: string;
  if (usable.length === 0 && unverified > 0) {
    return locale === "en"
      ? `${lead}, Google returned redirect links whose destination could not be identified, so the site's ranking could not be verified.`
      : `${lead}, גוגל החזיר קישורי הפניה שלא ניתן היה לזהות את יעדם, ולכן לא ניתן היה לאמת את מיקום האתר.`;
  } else if (usable.length === 0) {
    sentence =
      locale === "en"
        ? `${lead}, no organic results were returned for any phrase in this check.`
        : `${lead}, לא התקבלו תוצאות אורגניות לאף אחד מהביטויים בבדיקה זו.`;
  } else if (found.length === 0) {
    sentence =
      locale === "en"
        ? `${lead}, the site was not found in the organic results returned for ${enCountPhrase(usable.length)}.`
        : `${lead}, האתר לא נמצא בתוצאות האורגניות שהתקבלו ${heCountPhrase(usable.length)}.`;
  } else if (found.length === usable.length) {
    sentence =
      locale === "en"
        ? `${lead}, the site appears in organic results for ${enCountPhrase(usable.length)} — best position ${best}.`
        : `${lead}, האתר נמצא בתוצאות האורגניות ${heCountPhrase(usable.length, true)} — הגבוה ביותר במקום ${best}.`;
  } else {
    sentence =
      locale === "en"
        ? `${lead}, the site was found for ${found.length} of ${usable.length} phrases — best position ${best}.`
        : `${lead}, האתר נמצא ב־${found.length} מתוך ${usable.length} ביטויים — הגבוה ביותר במקום ${best}.`;
  }
  if (unverified > 0) {
    sentence +=
      locale === "en"
        ? ` For ${unverified === 1 ? "one phrase" : `${unverified} phrases`} the ranking could not be verified (redirect links with no identifiable destination).`
        : ` עבור ${unverified === 1 ? "ביטוי אחד" : `${unverified} ביטויים`} לא ניתן היה לאמת את המיקום (קישורי הפניה שלא ניתן לזהות את יעדם).`;
  }
  if (missing > 0 && usable.length > 0) {
    sentence +=
      locale === "en"
        ? ` No search results for ${missing === 1 ? "one phrase" : `${missing} phrases`} in this check.`
        : ` עבור ${missing === 1 ? "ביטוי אחד" : `${missing} ביטויים`} לא התקבלו תוצאות חיפוש בבדיקה זו.`;
  }
  return sentence;
}

export type AiOverviewTally = {
  shown: number;
  cited: number;
  notShown: number;
  unverified: number;
  noProvider: number;
};

export function tallyAiOverviews(rows: readonly VisibilityRow[]): AiOverviewTally {
  const t: AiOverviewTally = { shown: 0, cited: 0, notShown: 0, unverified: 0, noProvider: 0 };
  for (const r of rows) {
    if (r.partialError) t.noProvider += 1;
    else if (r.aiStatus === "shown_site_cited") {
      t.shown += 1;
      t.cited += 1;
    } else if (r.aiStatus === "shown_site_not_cited") t.shown += 1;
    else if (r.aiStatus === "not_shown") t.notShown += 1;
    else t.unverified += 1;
  }
  return t;
}

/** Full Google AI overview state in words, including mixed runs. */
export function describeGoogleAiOverviews(rows: readonly VisibilityRow[], locale: L): string {
  const t = tallyAiOverviews(rows);
  const parts: string[] = [];
  if (locale === "en") {
    if (t.shown === 1) parts.push(t.cited ? "One AI overview appeared and cited the site." : "One AI overview appeared and did not cite the site.");
    else if (t.shown > 1) parts.push(`${t.shown} AI overviews appeared; the site was cited in ${t.cited}.`);
    const n = t.notShown;
    const u = t.unverified;
    const nPhrase = t.shown > 0 ? (n === 1 ? "For another phrase" : `For ${n} other phrases`) : n === 1 ? "For one phrase" : `For ${n} phrases`;
    if (t.shown === 0 && u === 0 && n > 0 && t.noProvider === 0) parts.push("No AI overview appeared for the phrases checked.");
    else if (n > 0 && u > 0) parts.push(`${nPhrase} no overview appeared, and ${u === 1 ? "one phrase" : `${u} phrases`} could not be verified.`);
    else if (n > 0) parts.push(`${nPhrase} no overview appeared.`);
    else if (u > 0) parts.push(t.shown === 0 && t.noProvider === 0 ? "We could not verify whether an AI overview appeared." : `${u === 1 ? "One phrase" : `${u} phrases`} could not be verified.`);
    if (t.noProvider > 0) {
      parts.push(
        `No Google result for ${t.noProvider === 1 ? "one phrase" : `${t.noProvider} phrases`} in this check.`,
      );
    }
    return parts.join(" ");
  }
  if (t.shown === 1) parts.push(t.cited ? "הוצגה סקירה אחת והאתר צוטט בה." : "הוצגה סקירה אחת והאתר לא צוטט בה.");
  else if (t.shown > 1) {
    parts.push(
      t.cited === 0
        ? `הוצגו ${t.shown} סקירות והאתר לא צוטט באף אחת מהן.`
        : `הוצגו ${t.shown} סקירות והאתר צוטט ב־${t.cited} מהן.`,
    );
  }
  const n = t.notShown;
  const u = t.unverified;
  const nPhrase = t.shown > 0 ? (n === 1 ? "בביטוי נוסף" : `ב־${n} ביטויים נוספים`) : n === 1 ? "בביטוי אחד" : `ב־${n} ביטויים`;
  const uPhrase = u === 1 ? "בביטוי אחד" : `ב־${u} ביטויים`;
  if (t.shown === 0 && u === 0 && n > 0 && t.noProvider === 0) parts.push("לא הוצגה סקירת AI לאף אחד מהביטויים שנבדקו.");
  else if (n > 0 && u > 0) parts.push(`${nPhrase} לא הוצגה סקירה, ו${uPhrase} לא ניתן היה לאמת.`);
  else if (n > 0) parts.push(`${nPhrase} לא הוצגה סקירה.`);
  else if (u > 0) parts.push(t.shown === 0 && t.noProvider === 0 ? "לא ניתן היה לאמת אם הוצגה סקירת AI." : `${uPhrase} לא ניתן היה לאמת.`);
  if (t.noProvider > 0) {
    parts.push(
      `עבור ${t.noProvider === 1 ? "ביטוי אחד" : `${t.noProvider} ביטויים`} לא התקבלו תוצאות גוגל בבדיקה זו.`,
    );
  }
  return parts.join(" ");
}

/** Map scanned page URLs to document titles from the site check crawl. */
export function pageTitleIndexFromScannedPages(pages: readonly AnalyzablePage[]): Map<string, string> {
  const out = new Map<string, string>();
  for (const page of pages) {
    const title = page.parsed.title.replace(/\s+/g, " ").trim();
    if (!title) continue;
    const key = page.url.split("#")[0]!.replace(/\/$/, "").toLowerCase();
    out.set(key, title);
    try {
      const u = new URL(page.url);
      out.set(`${u.origin}${u.pathname}`.replace(/\/$/, "").toLowerCase(), title);
    } catch {
      /* skip */
    }
  }
  return out;
}

function pageLabelFromUrl(
  url: string,
  homeUrl: string,
  locale: L,
  pageTitles?: Map<string, string>,
  documentTitle?: string | null,
): string {
  try {
    const key = url.split("#")[0]!.replace(/\/$/, "").toLowerCase();
    const fromScan = pageTitles?.get(key);
    if (fromScan && fromScan.length >= 3) return fromScan;
  } catch {
    /* fall through */
  }
  const title = documentTitle?.replace(/\s+/g, " ").trim();
  if (title && title.length >= 3 && title.length <= 80) return title;
  try {
    const u = new URL(url);
    const home = new URL(homeUrl);
    if (u.pathname.replace(/\/$/, "") === home.pathname.replace(/\/$/, "")) return locale === "en" ? "Homepage" : "דף הבית";
    const leaf = decodeURIComponent(u.pathname.replace(/\/$/, "").split("/").filter(Boolean).pop() ?? "");
    const slug = leaf.replace(/[-_]+/g, " ");
    if (slug && /[\p{Script=Hebrew}]/u.test(slug)) return slug;
    if (slug && /[a-z]/i.test(slug)) {
      return locale === "en" ? "The page that ranked on Google" : "לעמוד שדורג בגוגל";
    }
    return slug || u.hostname;
  } catch {
    return url;
  }
}

/**
 * Steps backed by evidence in this run. The first item is the report's "first step".
 * A page-specific step needs an identified page and a finding that explains why.
 */
function organicSampleContext(
  locale: L,
  meta: {
    locationLabel: string;
    languageLabel: string;
    device: string;
    checkedAt: string;
  } | null,
): string {
  if (!meta) return "";
  const when = new Date(meta.checkedAt).toLocaleString(locale === "en" ? "en-IL" : "he-IL", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Asia/Jerusalem",
  });
  return locale === "en"
    ? ` Sample: ${meta.locationLabel}, ${meta.languageLabel}, ${meta.device === "mobile" ? "mobile" : "desktop"}, ${when}.`
    : ` המדגם: ${meta.locationLabel}, ${meta.languageLabel}, ${meta.device === "mobile" ? "נייד" : "מחשב"}, ${when}.`;
}

function recommendationPriority(index: number): VisibilityRecommendationPriority {
  if (index === 0) return "high";
  if (index === 1) return "medium";
  return "low";
}

export function recommendationPriorityLabel(priority: VisibilityRecommendationPriority, locale: L): string {
  if (locale === "en") {
    return priority === "high" ? "High priority" : priority === "medium" ? "Medium priority" : "Lower priority";
  }
  return priority === "high" ? "עדיפות גבוהה" : priority === "medium" ? "עדיפות בינונית" : "עדיפות נמוכה";
}

export function buildVisibilityRecommendations(input: {
  locale: L;
  homeUrl: string;
  services: readonly string[];
  area: string | null;
  googleRows: readonly VisibilityRow[] | null;
  googleMeta?: {
    locationLabel: string;
    languageLabel: string;
    device: string;
    checkedAt: string;
  } | null;
  discoveryRows: readonly AiQueryResult[];
  rich: readonly RichResultsFinding[];
  scannedPages?: readonly AnalyzablePage[];
}): VisibilityRecommendation[] {
  const { locale } = input;
  const pageTitles = input.scannedPages?.length ? pageTitleIndexFromScannedPages(input.scannedPages) : undefined;
  const recs: VisibilityRecommendation[] = [];
  const rows = input.googleRows ?? [];
  const sampleCtx = organicSampleContext(locale, input.googleMeta ?? null);
  const found = rows.filter((r) => organicRowState(r) === "found");
  const notFound = rows.filter((r) => organicRowState(r) === "not_found");

  if (notFound.length > 0 && found.length === 0) {
    const first = notFound[0]!;
    const others = notFound.length - 1;
    recs.push({
      title: locale === "en" ? "Verify ranking before making changes" : "לאמת את הדירוג לפני שינויים",
      priority: "high",
      saw:
        locale === "en"
          ? `The site was not in the ${first.organicDepthChecked} organic results checked for “${first.query}”${others > 0 ? ` or ${others === 1 ? "one other phrase" : `${others} other phrases`}` : ""}.${sampleCtx} This is one check — it does not mean the site is absent from Google altogether.`
          : `האתר לא נמצא ב־${first.organicDepthChecked} התוצאות האורגניות שנבדקו עבור "${first.query}"${others > 0 ? ` ובעוד ${others === 1 ? "ביטוי אחד" : `${others} ביטויים`}` : ""}.${sampleCtx} זו בדיקה נקודתית — לא אומרת שהאתר לא מופיע בגוגל באופן כללי.`,
      action:
        locale === "en"
          ? "First verify the ranking with rank tracking or a repeat search using the same location and device as this check. Only then decide whether to adjust or promote a page."
          : "קודם לאמת את הדירוג במעקב דירוגים או בחיפוש חוזר באותו מיקום ומכשיר כמו בבדיקה. רק אחר כך להחליט אם לשנות או לקדם עמוד.",
      where: "",
    });
  } else if (notFound.length > 0) {
    const q = notFound[0]!;
    recs.push({
      title: locale === "en" ? `Verify “${q.query}” before changes` : `לאמת את "${q.query}" לפני שינויים`,
      priority: "high",
      saw:
        locale === "en"
          ? `Not in the ${q.organicDepthChecked} organic results checked in this run.${sampleCtx} Not proof the site is missing from Google overall.`
          : `האתר לא נמצא ב־${q.organicDepthChecked} התוצאות האורגניות שנבדקו בבדיקה זו.${sampleCtx} לא הוכחה היעדרות כללית מגוגל.`,
      action:
        locale === "en"
          ? "Verify ranking for the same location and device, then choose the right page — avoid major page changes based on this sample alone."
          : "לאמת את הדירוג באותו מיקום ומכשיר, ואז לבחור את העמוד המתאים — בלי שינויים דרמטיים רק על בסיס המדגם הזה.",
      where: "",
    });
  }

  const lowRank = found.find((r) => (r.organicPosition ?? 0) > 3 && r.organicUrl);
  if (lowRank?.organicUrl) {
    const label = pageLabelFromUrl(lowRank.organicUrl, input.homeUrl, locale, pageTitles);
    recs.push({
      title: locale === "en" ? `“${lowRank.query}”: position ${lowRank.organicPosition}` : `"${lowRank.query}": מקום ${lowRank.organicPosition}`,
      priority: "medium",
      saw:
        locale === "en"
          ? `${label} ranks at position ${lowRank.organicPosition} for this phrase.`
          : `${label} מופיע במקום ${lowRank.organicPosition} בביטוי הזה.`,
      action:
        locale === "en"
          ? "Open the page and compare it with the results above it — heading, opening, and what the customer is looking for."
          : "כדאי לפתוח את העמוד ולהשוות אותו לתוצאות שמעליו — כותרת, פתיח ומה שהלקוח מחפש.",
      where: label,
      pageUrl: lowRank.organicUrl,
    });
  }

  const answered = input.discoveryRows.filter((r) => aiAnswerCountsTowardVerifiedVisibility(r));
  const mentioned = answered.filter((r) => r.businessMentioned === true);
  const service = input.services[0];
  const serviceInArea = service ? (input.area ? (locale === "en" ? `${service} in ${input.area}` : `${service} ב${input.area}`) : service) : null;
  if (answered.length > 0 && mentioned.length === 0) {
    recs.push({
      title: locale === "en" ? "Not mentioned in AI answers" : "העסק לא הוזכר בתשובות ה־AI",
      priority: "medium",
      saw:
        locale === "en"
          ? `The business was not mentioned in ${answered.length === 1 ? "the answer" : `the ${answered.length} answers`} we checked — this sample only, not proof it never appears in AI answers elsewhere.`
          : `העסק לא הוזכר ${answered.length === 1 ? "בתשובה שנבדקה" : `ב־${answered.length} התשובות שנבדקו`} — בדיקה זו בלבד, לא הוכחה שהעסק לא מופיע באף מקום.`,
      action:
        locale === "en"
          ? `Check which page on your site matches ${serviceInArea ?? "this service"} and that it states the service and area clearly.`
          : `כדאי לבדוק איזה עמוד באתר מתאים ל${serviceInArea ?? "שירות"}, ושהוא מתאר בבירור את השירות והאזור.`,
      where: "",
    });
  } else if (mentioned.length > 0 && !answered.some((r) => r.officialSiteCited)) {
    recs.push({
      title: locale === "en" ? "Appeared in AI answers without your site link" : "הופיע בתשובות AI בלי קישור לאתר",
      priority: "medium",
      saw:
        locale === "en"
          ? `Mentioned in ${mentioned.length} of ${answered.length} answers, without a link to your site.`
          : `הוזכר ב־${mentioned.length} מתוך ${answered.length} תשובות, בלי קישור לאתר.`,
      action:
        locale === "en"
          ? "Check that the relevant service page states the service and area clearly, so there is a page worth citing."
          : "כדאי לבדוק שעמוד השירות הרלוונטי מתאר את השירות והאזור בבירור, כך שיהיה עמוד שאפשר לצטט.",
      where: "",
    });
  }

  const richGap = input.rich.find((r) => r.status === "opportunity");
  if (richGap) {
    recs.push({
      title: locale === "en" ? "Structured data opportunity" : "הזדמנות לנתונים מובנים",
      priority: "low",
      saw: richGap.detail,
      action:
        locale === "en"
          ? "Add the missing structured data on this page and validate it in Google's Rich Results Test."
          : "כדאי להוסיף לעמוד את הנתונים המובנים החסרים ולבדוק אותם בכלי Rich Results של גוגל.",
      where: pageLabelFromUrl(richGap.pageUrl, input.homeUrl, locale, pageTitles),
      pageUrl: richGap.pageUrl,
    });
  }

  const seen = new Set<string>();
  const filtered = recs.filter((r) => {
    const key = `${r.title}|${r.action}`;
    if (seen.has(key) || seen.has(r.action)) return false;
    seen.add(key);
    seen.add(r.action);
    return true;
  });
  return filtered.map((r, i) => ({ ...r, priority: r.priority ?? recommendationPriority(i) }));
}
