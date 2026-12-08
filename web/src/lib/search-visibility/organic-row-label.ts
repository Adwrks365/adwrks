import { organicResultsCheckedForRow } from "./organic-customer-copy";
import type { SearchVisibilityLocale, VisibilityRow } from "./types";

export type OrganicRowDisplay = {
  /** Exactly one of: found at X, not in the N organic results received, no provider result. */
  text: string;
  url: string | null;
  /** Row had a provider error — do not infer visibility gaps from this query */
  unusable: boolean;
};

export type OrganicRowState = "found" | "not_found" | "unverified" | "missing";

/** Single source of truth for counting a phrase in summaries and cards. */
export function organicRowState(row: VisibilityRow): OrganicRowState {
  if (row.partialError) return "missing";
  if (
    row.organicDepthChecked === 0 &&
    row.organicPosition == null &&
    !row.organicUnverified
  ) {
    return "missing";
  }
  if (row.organicPosition != null) return "found";
  if (row.organicUnverified) return "unverified";
  return "not_found";
}

export function formatOrganicRowDisplay(
  row: VisibilityRow,
  locale: SearchVisibilityLocale,
): OrganicRowDisplay {
  if (organicRowState(row) === "unverified") {
    const n = row.unresolvedOrganic ?? 0;
    return {
      text:
        locale === "en"
          ? `Could not be verified — ${n === 1 ? "one result was a redirect" : `${n} results were redirects`} with no identifiable destination`
          : `לא ניתן היה לאמת — ${n === 1 ? "תוצאה אחת הגיעה כקישור הפניה" : `${n} תוצאות הגיעו כקישורי הפניה`} שלא ניתן לזהות את יעדם`,
      url: null,
      unusable: true,
    };
  }
  if (row.partialError === "partial_depth" || row.partialError === "unresolved_url" || row.partialError === "ai_overview_async") {
    const text =
      row.partialError === "unresolved_url"
        ? locale === "en"
          ? "Some results had no identifiable address, so we can't tell whether the site appears on Google."
          : "חלק מתוצאות החיפוש הגיעו בלי כתובת שניתן לזהות, ולכן אי אפשר לקבוע אם האתר מופיע בגוגל."
        : row.partialError === "ai_overview_async"
          ? locale === "en"
            ? "The AI overview was still loading, so this phrase is not a complete result."
            : "סקירת ה-AI עדיין נטענה, ולכן זו אינה תוצאה מלאה לביטוי הזה."
          : locale === "en"
            ? "Only part of the search results were checked, so we can't tell whether the site appears on Google."
            : "הבדיקה כיסתה רק חלק מתוצאות החיפוש, ולכן אי אפשר לקבוע אם האתר מופיע בגוגל.";
    return { text, url: null, unusable: true };
  }
  if (organicRowState(row) === "missing") {
    return {
      text: row.partialError
        ? locale === "en"
          ? "No search results for this phrase"
          : "לא התקבלו תוצאות חיפוש לביטוי זה"
        : locale === "en"
          ? "No organic results in this sample"
          : "לא התקבלו תוצאות אורגניות בדגימה זו",
      url: null,
      unusable: true,
    };
  }
  if (row.organicPosition != null && row.organicUrl) {
    return {
      text: locale === "en" ? `Found at position ${row.organicPosition}` : `נמצא במקום ${row.organicPosition}`,
      url: row.organicUrl,
      unusable: false,
    };
  }
  const depth = organicResultsCheckedForRow(row);
  if (depth != null) {
    return {
      text:
        locale === "en"
          ? `Not found in the ${depth} organic results checked`
          : `לא נמצא ב־${depth} תוצאות אורגניות שנבדקו`,
      url: null,
      unusable: false,
    };
  }
  return {
    text:
      locale === "en"
        ? "Not found in the organic results checked for this phrase"
        : "לא נמצא בתוצאות האורגניות שנבדקו עבור ביטוי זה",
    url: null,
    unusable: false,
  };
}

export function formatAiOverviewStatus(
  status: VisibilityRow["aiStatus"],
  locale: SearchVisibilityLocale,
): string {
  switch (status) {
    case "not_shown":
      return locale === "en" ? "No AI overview" : "לא הוצגה סקירה";
    case "shown_site_cited":
      return locale === "en" ? "AI overview · site cited" : "הוצגה סקירה · האתר צוטט";
    case "shown_site_not_cited":
      return locale === "en" ? "AI overview · site not cited" : "הוצגה סקירה · האתר לא צוטט";
    default:
      return locale === "en" ? "Could not be verified" : "לא ניתן היה לאמת";
  }
}
