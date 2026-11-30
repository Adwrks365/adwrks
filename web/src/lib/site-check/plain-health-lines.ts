import type { SiteCheckReport } from "./types";
import type { SiteCheckLocale } from "./types";

export function plainHealthLines(report: SiteCheckReport, locale: SiteCheckLocale): string[] {
  const lines: string[] = [];
  const m = report.auditScore?.metrics ?? [];
  const contact = m.find((x) => x.id === "contact");
  const links = m.find((x) => x.id === "links");
  const images = m.find((x) => x.id === "images");

  if (contact && contact.verified > 0) {
    lines.push(
      locale === "en"
        ? `We found a clear way to contact you on ${contact.passed} of ${contact.verified} key pages checked.`
        : `מצאנו דרך ברורה ליצור קשר ב־${contact.passed} מתוך ${contact.verified} עמודים מרכזיים שנבדקו.`,
    );
  }
  if (links && links.verified > 0) {
    lines.push(
      locale === "en"
        ? `${links.passed} of ${links.verified} checked links opened successfully.`
        : `${links.passed} מתוך ${links.verified} קישורים שנבדקו נפתחו בהצלחה.`,
    );
  }
  if (images && images.verified > 0) {
    lines.push(
      locale === "en"
        ? `${images.passed} of ${images.verified} hero images loaded.`
        : `${images.passed} מתוך ${images.verified} תמונות מרכזיות נטענו.`,
    );
  }

  if (lines.length === 0) {
    lines.push(
      locale === "en"
        ? `We checked ${report.pagesScanned} pages on the site.`
        : `בדקנו ${report.pagesScanned} עמודים באתר.`,
    );
  }
  return lines;
}