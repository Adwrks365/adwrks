import type { AiCitation, BusinessVisibilityLocale } from "./types";

export type CitationKind = "official" | "maps" | "search" | "web";

export type DisplayCitation = {
  url: string;
  label: string;
  kind: CitationKind;
};

const HOST_LIKE = /^(?:www\.)?[\w-]+(?:\.[\w-]+)+$/i;

function safeUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function hostOf(u: URL): string {
  return u.hostname.replace(/^www\./i, "").toLowerCase();
}

function isGoogleHost(host: string): boolean {
  return /(^|\.)google\.[a-z.]+$/i.test(host);
}

function isMapsUrl(u: URL): boolean {
  const host = hostOf(u);
  if (/^maps\.google\./i.test(host) || host === "maps.app.goo.gl") return true;
  if (host === "goo.gl" && u.pathname.startsWith("/maps")) return true;
  return isGoogleHost(host) && (u.pathname.startsWith("/maps") || u.searchParams.has("cid"));
}

function isSearchUrl(u: URL): boolean {
  return isGoogleHost(hostOf(u)) && u.pathname.startsWith("/search");
}

function decodePart(s: string): string {
  try {
    return decodeURIComponent(s.replace(/\+/g, " ")).replace(/\s+/g, " ").trim();
  } catch {
    return s.replace(/\+/g, " ").trim();
  }
}

function usableTitle(title: string | undefined): string | null {
  const t = title?.replace(/\s+/g, " ").trim();
  if (!t || HOST_LIKE.test(t) || /^https?:\/\//i.test(t)) return null;
  return t;
}

function mapsPlaceName(u: URL, title: string | undefined): string | null {
  const place = u.pathname.match(/\/maps\/place\/([^/]+)/);
  if (place?.[1]) return decodePart(place[1]);
  for (const key of ["q", "query"]) {
    const v = u.searchParams.get(key);
    if (v && !/^-?\d+(?:\.\d+)?,\s*-?\d+(?:\.\d+)?$/.test(v)) return decodePart(v);
  }
  return usableTitle(title);
}

function mapsDestinationKey(u: URL, name: string | null): string {
  const cid = u.searchParams.get("cid");
  if (cid) return `maps:cid:${cid}`;
  if (name) return `maps:name:${name.toLowerCase()}`;
  return `maps:url:${u.origin}${u.pathname}${u.search}`;
}

function pageLeaf(u: URL): string | null {
  const leaf = decodePart(u.pathname.replace(/\/$/, "").split("/").filter(Boolean).pop() ?? "");
  if (!leaf || leaf.length < 2 || leaf.length > 60 || /^\d+$/.test(leaf)) return null;
  return leaf.replace(/[-_]+/g, " ");
}

/** Readable, deduplicated source links; maps links labeled by destination, Google searches collapsed. */
export function displayCitations(
  citations: readonly AiCitation[],
  input: { domain: string; locale: BusinessVisibilityLocale },
): DisplayCitation[] {
  const bareDomain = input.domain.replace(/^www\./i, "").toLowerCase();
  const byKey = new Map<string, DisplayCitation>();

  for (const c of citations) {
    const u = safeUrl(c.url);
    if (!u) continue;
    const host = hostOf(u);
    let kind: CitationKind;
    let label: string;
    let key: string;

    if (isMapsUrl(u)) {
      const name = mapsPlaceName(u, c.title);
      kind = "maps";
      label = name ? `${name} · Google Maps` : "Google Maps";
      key = mapsDestinationKey(u, name);
    } else if (isSearchUrl(u)) {
      kind = "search";
      label = input.locale === "en" ? "Google search" : "חיפוש בגוגל";
      key = "search:google";
    } else if (host === bareDomain || host.endsWith(`.${bareDomain}`)) {
      kind = "official";
      const leaf = usableTitle(c.title) ?? pageLeaf(u);
      label = leaf ? `${host} · ${leaf}` : host;
      key = `web:${host}${u.pathname.replace(/\/$/, "")}`;
    } else {
      kind = "web";
      const title = usableTitle(c.title) ?? pageLeaf(u);
      label = title ? `${title} · ${host}` : host;
      key = `web:${host}${u.pathname.replace(/\/$/, "")}`;
    }
    if (!byKey.has(key)) byKey.set(key, { url: c.url, label, kind });
  }

  const labelCount = new Map<string, number>();
  return [...byKey.values()].map((c) => {
    const n = (labelCount.get(c.label) ?? 0) + 1;
    labelCount.set(c.label, n);
    return n === 1 ? c : { ...c, label: `${c.label} (${n})` };
  });
}

/** URL-level dedupe kept for parsing; display grouping happens in `displayCitations`. */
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
