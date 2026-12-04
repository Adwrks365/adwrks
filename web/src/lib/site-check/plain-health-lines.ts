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
        ? `We found a way to contact you on ${contact.passed} of ${contact.verified} key pages checked.`
        : `מצאנו אפשרות ליצירת קשר ב־${contact.passed} מתוך ${contact.verified} עמודים מרכזיים שנבדקו.`,
    );
  }
  if (links && links.verified > 0) {
    lines.push(
      locale === "en"
        ? `${links.passed} of ${links.verified} valid links out of links probed.`
        : `${links.passed} מתוך ${links.verified} קישורים תקינים מתוך הקישורים שנבדקו.`,
    );
  }
  if (images && images.verified > 0) {
    lines.push(
      locale === "en"
        ? `${images.passed} of ${images.verified} available images out of images probed.`
        : `${images.passed} מתוך ${images.verified} תמונות זמינות מתוך התמונות שנבדקו.`,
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