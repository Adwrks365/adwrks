import type { BusinessVisibilityLocale } from "@/lib/business-visibility/types";
import type { SearchVisibilityReport, VisibilityRow } from "./types";

function glFromCheckUrl(checkUrl: string | null | undefined): string | null {
  if (!checkUrl) return null;
  try {
    return new URL(checkUrl).searchParams.get("gl");
  } catch {
    return null;
  }
}

function summarizeFromWeb(rows: readonly VisibilityRow[]): {
  totalOrganic: number;
  fromWeb: number;
  resolvePoisoned: boolean;
} {
  let totalOrganic = 0;
  let fromWeb = 0;
  let resolvePoisoned = false;
  for (const row of rows) {
    const trace = row.providerTrace;
    if (!trace) continue;
    if (trace.resolvePoisonedResults) resolvePoisoned = true;
    for (const o of trace.topOrganic) {
      totalOrganic += 1;
      if (o.fromWeb) fromWeb += 1;
    }
  }
  return { totalOrganic, fromWeb, resolvePoisoned };
}

/**
 * User-facing note when comparing provider SERP to manual Google search.
 * Built before provider traces are stripped from API responses.
 */
export function buildOrganicSamplingNote(
  locale: BusinessVisibilityLocale,
  report: SearchVisibilityReport,
): string | null {
  if (report.provider !== "dataforseo" || report.isDemoData) return null;

  const { totalOrganic, fromWeb, resolvePoisoned } = summarizeFromWeb(report.rows);
  const glValues = new Set<string>();
  for (const row of report.rows) {
    const gl = glFromCheckUrl(row.providerTrace?.checkUrl);
    if (gl) glValues.add(gl);
  }

  const parts: string[] = [];
  const depth = report.rows[0]?.organicDepthChecked ?? 20;
  const device =
    report.device === "mobile"
      ? locale === "en"
        ? "mobile"
        : "נייד"
      : locale === "en"
        ? "desktop"
        : "מחשב";

  if (locale === "en") {
    parts.push(
      `Organic rankings reflect what the provider returned for ${report.locationLabel} (location_code ${report.providerLocationCode}), ${report.languageLabel}, ${device}, at the time shown above.`,
    );
    parts.push(`Up to ${depth} organic results were checked per phrase.`);
    if (resolvePoisoned && fromWeb > 0 && totalOrganic > 0 && fromWeb >= totalOrganic) {
      parts.push(
        "All organic rows in this run were marked from_web — DataForSEO refreshed poisoned SERP listings (Web-mode correction). Manual search may look different if correction is off or Google shows another carousel.",
      );
    } else if (resolvePoisoned && fromWeb > 0) {
      parts.push(
        `${fromWeb} of ${totalOrganic} organic rows were corrected via DataForSEO poisoned-SERP handling (from_web).`,
      );
    }
    if (glValues.size > 0) {
      const glList = [...glValues].join(", ");
      parts.push(
        `The provider check_url sometimes includes gl=${glList} — a Google preview parameter in DataForSEO's link, not a location we override. We do not change location_code or provider payloads.`,
      );
    }
    parts.push(
      "If a phrase is missing here but visible in your browser, compare the same city, device, language, and time, or use rank tracking.",
    );
  } else {
    parts.push(
      `הדירוג האורגני מבוסס על מה שהספק החזיר עבור ${report.locationLabel} (location_code ${report.providerLocationCode}), ${report.languageLabel}, ${device}, במועד שמופיע למעלה.`,
    );
    parts.push(`נבדקו עד ${depth} תוצאות אורגניות לכל ביטוי.`);
    if (resolvePoisoned && fromWeb > 0 && totalOrganic > 0 && fromWeb >= totalOrganic) {
      parts.push(
        "כל שורות האורגני בריצה זו סומנו from_web — DataForSEO ריענן תוצאות poisoned SERP (תיקון במצב Web). חיפוש ידני עלול להיראות אחרת אם התיקון כבוי או שגוגל מציגה קרוסלה אחרת.",
      );
    } else if (resolvePoisoned && fromWeb > 0) {
      parts.push(`${fromWeb} מתוך ${totalOrganic} שורות אורגני תוקנו דרך טיפול poisoned-SERP של DataForSEO (from_web).`);
    }
    if (glValues.size > 0) {
      const glList = [...glValues].join(", ");
      parts.push(
        `ב-check_url של הספק מופיע לעיתים gl=${glList} — פרמטר תצוגה של גוגל בקישור של DataForSEO, לא מיקום שאנחנו מחליפים. לא משנים location_code או בקשות לספק.`,
      );
    }
    parts.push(
      "אם ביטוי חסר כאן אך מופיע בדפדפן, השוו לאותה עיר, מכשיר, שפה ושעה, או השתמשו במעקב דירוגים.",
    );
  }

  return parts.join(" ");
}