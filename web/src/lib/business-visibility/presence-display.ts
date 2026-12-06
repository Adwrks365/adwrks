import type { BusinessVisibilityLocale, PublicProfileFinding } from "./types";

export function isGoogleMapsProfileFinding(finding: Pick<PublicProfileFinding, "platform">): boolean {
  return /google\s*maps|^maps$/i.test(finding.platform.trim());
}

export function googleMapsRankingNotMeasuredNote(locale: BusinessVisibilityLocale): string {
  return locale === "en"
    ? "Map placement in Google Maps search was not measured in this check."
    : "מיקום בחיפוש המפות לא נמדד בבדיקה זו.";
}

/** Customer-facing badge tone — site discovery is not a failure when search did not re-verify. */
export function presenceProfileBadgeTone(
  finding: PublicProfileFinding,
): "positive" | "unverified" | "opportunity" {
  if (finding.status === "not_found") return "opportunity";
  if (finding.status === "verified" || finding.status === "site_linked") return "positive";
  if (finding.linkedFromSite && finding.presenceKind === "business_profile" && !finding.verifiedInPublicSearch) {
    return "positive";
  }
  if (finding.status === "needs_verification") return "unverified";
  return "unverified";
}

export function isSiteLinkedProfileDiscovery(finding: PublicProfileFinding): boolean {
  return (
    Boolean(finding.linkedFromSite) &&
    finding.presenceKind === "business_profile" &&
    !finding.verifiedInPublicSearch &&
    (finding.status === "site_linked" || finding.status === "needs_verification")
  );
}

export function presencePlatformIcon(platform: string): string {
  const p = platform.toLowerCase();
  if (p.includes("google maps") || p.includes("maps")) return "📍";
  if (p.includes("instagram")) return "📷";
  if (p.includes("facebook")) return "👤";
  if (p.includes("linkedin")) return "💼";
  if (p.includes("youtube")) return "▶️";
  if (p.includes("g2")) return "⭐";
  if (p.includes("tripadvisor")) return "🦉";
  if (p.includes("web") || p.includes("אזכור")) return "🔗";
  return "🌐";
}

export function presenceSourceLabel(finding: PublicProfileFinding, locale: BusinessVisibilityLocale): string {
  const en = locale === "en";
  const linked = finding.linkedFromSite;
  const verifiedSearch = finding.verifiedInPublicSearch;
  if (isSiteLinkedProfileDiscovery(finding) || finding.status === "site_linked") {
    return en ? "Profile link found on your website" : "קישור לפרופיל שנמצא באתר";
  }
  if (linked && verifiedSearch) {
    return en ? "Linked from your site and verified in public search" : "קישור מהאתר ואומת בחיפוש ציבורי";
  }
  if (finding.presenceKind === "business_profile" || linked) {
    return en ? "Linked from your website" : "קישור מהאתר שלכם";
  }
  if (verifiedSearch || finding.status === "verified") {
    return en ? "Verified in public search" : "אומת בחיפוש ציבורי";
  }
  return en ? "Possible match — needs review" : "התאמה אפשרית — כדאי לבדוק";
}

export function presenceEvidenceText(finding: PublicProfileFinding, locale: BusinessVisibilityLocale): string {
  const en = locale === "en";
  const parts: string[] = [];
  if (finding.linkedFromSite) {
    parts.push(en ? "Outbound profile link on scanned pages." : "קישור יוצא לפרופיל בעמודים שנסרקו.");
  }
  if (finding.verifiedInPublicSearch) {
    parts.push(
      en
        ? "Matched in public search using name plus service, location, or the same profile handle as on your site."
        : "הותאם בחיפוש ציבורי לפי שם יחד עם שירות, מיקום או אותו מזהה פרופיל כמו באתר.",
    );
  }
  if (isGoogleMapsProfileFinding(finding) && (finding.linkedFromSite || finding.status === "site_linked")) {
    parts.push(googleMapsRankingNotMeasuredNote(locale));
  }
  if (parts.length) return parts.join(" ");
  if (finding.presenceKind === "business_profile") {
    return en
      ? "We found an outbound link to this profile on the scanned pages."
      : "מצאנו קישור יוצא לפרופיל הזה בעמודים שנסרקו.";
  }
  if (finding.status === "verified") {
    return en
      ? "Found in public search with corroborating details."
      : "נמצא בחיפוש ציבורי עם פרטים תומכים.";
  }
  return en
    ? "Found in public search — please confirm this profile belongs to your business."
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