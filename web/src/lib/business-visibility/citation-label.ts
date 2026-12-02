import type { AiCitation } from "./types";
import type { BusinessVisibilityLocale } from "./types";

function isGoogleSearchUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return /(^|\.)google\.com$/i.test(u.hostname) && /\/search/i.test(u.pathname + u.search);
  } catch {
    return /google\.com\/search/i.test(url);
  }
}

export function dedupeCitations(citations: AiCitation[]): AiCitation[] {
  const seen = new Set<string>();
  const out: AiCitation[] = [];
  for (const c of citations) {
    const key = c.url.trim().toLowerCase().replace(/\/$/, "");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(c);
  }
  return out;
}

export function formatCitationLabel(citation: AiCitation, locale: BusinessVisibilityLocale): string {
  if (isGoogleSearchUrl(citation.url)) {
    return locale === "en" ? "Google search" : "חיפוש בגוגל";
  }
  const title = citation.title?.trim();
  if (title && title.length > 0 && !/^https?:\/\//i.test(title)) return title;
  try {
    const host = new URL(citation.url).hostname.replace(/^www\./i, "");
    const path = decodeURIComponent(new URL(citation.url).pathname).replace(/\/$/, "");
    const leaf = path.split("/").filter(Boolean).pop();
    if (leaf && leaf.length > 1 && leaf.length < 60) return leaf;
    return host;
  } catch {
    return locale === "en" ? "Source" : "מקור";
  }
}