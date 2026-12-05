import type { BusinessVisibilityLocale, PublicProfileFinding } from "./types";

export function presenceSourceLabel(finding: PublicProfileFinding, locale: BusinessVisibilityLocale): string {
  if (finding.presenceKind === "business_profile" || finding.sourceType === "קישור יוצא מהאתר" || finding.sourceType === "outbound from site") {
    return locale === "en" ? "Linked from your website" : "קישור מהאתר שלכם";
  }
  if (finding.status === "verified") {
    return locale === "en" ? "Verified in public search" : "אומת בחיפוש ציבורי";
  }
  return locale === "en" ? "Possible match — needs review" : "התאמה אפשרית — כדאי לבדוק";
}

export function presenceEvidenceText(finding: PublicProfileFinding, locale: BusinessVisibilityLocale): string {
  if (finding.presenceKind === "business_profile") {
    return locale === "en"
      ? "We found an outbound link to this profile on the scanned pages."
      : "מצאנו קישור יוצא לפרופיל הזה בעמודים שנסרקו.";
  }
  if (finding.status === "verified") {
    return locale === "en"
      ? "Found in a public search and matched your business name together with your website or a listed service."
      : "נמצא בחיפוש ציבורי והותאם לשם העסק יחד עם האתר או אחד מהשירותים שמופיעים בדוח.";
  }
  return locale === "en"
    ? "Found in a public search — please confirm this profile belongs to your business."
    : "נמצא בחיפוש ציבורי — כדאי לוודא שהפרופיל שייך לעסק שלכם.";
}

export function externalWebMentionSourceLabel(finding: PublicProfileFinding, locale: BusinessVisibilityLocale): string {
  const src = finding.sourceType?.trim();
  if (src && src !== "Web") return src;
  return locale === "en" ? "Web" : "אתר";
}

export function presencePlatformTitle(finding: PublicProfileFinding): string {
  const raw = finding.platform.trim();
  const sep = raw.indexOf(":");
  if (sep > 0 && /^(Instagram|Facebook|Google Maps|LinkedIn)/i.test(raw)) {
    return raw.slice(0, sep).trim();
  }
  return raw;
}