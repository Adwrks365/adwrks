import type { SearchVisibilityLocale, VisibilityRow } from "./types";

export type OrganicRowDisplay = {
  /** Plain language for the report table */
  text: string;
  url: string | null;
  /** Row had a provider error — do not infer visibility gaps from this query */
  unusable: boolean;
};

export function formatOrganicRowDisplay(
  row: VisibilityRow,
  locale: SearchVisibilityLocale,
): OrganicRowDisplay {
  const unusable = Boolean(row.partialError);
  if (unusable) {
    return {
      text:
        locale === "en"
          ? "No result from provider"
          : "לא התקבלה תוצאה מהספק",
      url: null,
      unusable: true,
    };
  }
  if (row.organicPosition != null && row.organicUrl) {
    const pageBit =
      row.organicPageNumber != null
        ? locale === "en"
          ? ` (page ${row.organicPageNumber})`
          : ` (עמוד ${row.organicPageNumber})`
        : "";
    return {
      text:
        locale === "en"
          ? `Found at position ${row.organicPosition}${pageBit}`
          : `נמצא במקום ${row.organicPosition}${pageBit}`,
      url: row.organicUrl,
      unusable: false,
    };
  }
  const depth = row.organicDepthChecked > 0 ? row.organicDepthChecked : 20;
  return {
    text:
      locale === "en"
        ? `The site did not appear in the ${depth} organic results checked in this run`
        : `האתר לא הופיע ב־${depth} התוצאות האורגניות שנבדקו בהרצה זו`,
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
      return locale === "en" ? "Not shown" : "לא הוצגה";
    case "shown_site_cited":
      return locale === "en" ? "Shown · site in sources" : "הוצגה · האתר במקורות";
    case "shown_site_not_cited":
      return locale === "en" ? "Shown · site not in sources" : "הוצגה · האתר לא במקורות";
    default:
      return locale === "en" ? "Could not verify" : "לא ניתן לאמת";
  }
}