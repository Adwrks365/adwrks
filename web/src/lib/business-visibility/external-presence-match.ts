import { businessMentionAliases, textMentionsBusiness } from "./mention-aliases";
import type { BusinessProfile, PublicProfileFinding } from "./types";

function canonicalPresenceHost(hostname: string): string {
  const h = hostname.replace(/^www\./i, "").toLowerCase();
  if (h === "l.instagram.com") return "instagram.com";
  if (h === "m.facebook.com") return "facebook.com";
  return h;
}

/** Stable key for deduping the same social profile across URL variants. */
export function presenceProfileKey(url: string | null | undefined, platformHint?: string): string | null {
  if (!url) return null;
  const norm = normalizePresenceUrl(url);
  if (!norm) return null;
  const handle = instagramProfileHandle(url);
  if (handle) return `instagram:${handle}`;
  const plat = (platformHint ?? "").toLowerCase();
  if (plat.includes("facebook") && norm.startsWith("facebook.com/profile.php")) {
    return `facebook:${norm}`;
  }
  return norm;
}

export function instagramProfileHandle(url: string): string | null {
  try {
    const u = resolveInstagramRedirect(new URL(url));
    const host = canonicalPresenceHost(u.hostname);
    if (host !== "instagram.com") return null;
    const seg = u.pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    if (!seg[0] || seg[0] === "p" || seg[0] === "reel" || seg[0] === "tv") return null;
    return seg[0].toLowerCase();
  } catch {
    return null;
  }
}

function resolveInstagramRedirect(url: URL): URL {
  if (/^l\.instagram\.com$/i.test(url.hostname.replace(/^www\./i, ""))) {
    const nested = url.searchParams.get("u");
    if (nested) return new URL(nested);
  }
  return url;
}

export function normalizePresenceUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    let u = resolveInstagramRedirect(new URL(url));
    const host = canonicalPresenceHost(u.hostname);
    let path = u.pathname.replace(/\/+$/, "").toLowerCase() || "/";
    if (host === "instagram.com") {
      const seg = path.split("/").filter(Boolean);
      if (!seg.length || seg[0] === "p" || seg[0] === "reel" || seg[0] === "tv") return null;
      path = `/${seg[0]}`;
      return `${host}${path}`;
    }
    if (host === "facebook.com" && path.includes("profile.php")) {
      const id = u.searchParams.get("id");
      return id ? `${host}/profile.php?id=${id}` : `${host}${path}${u.search}`;
    }
    return `${host}${path}${u.search}`;
  } catch {
    return null;
  }
}

export function urlOnBusinessDomain(href: string, domain: string): boolean {
  try {
    const host = new URL(href).hostname.replace(/^www\./i, "").toLowerCase();
    const bare = domain.replace(/^www\./i, "").toLowerCase();
    return host === bare || host.endsWith(`.${bare}`);
  } catch {
    return false;
  }
}

export type PublicPresenceMatch = {
  score: number;
  verified: boolean;
  signals: string[];
};

/** Name + city alone is not verified; needs domain in URL or an offering match. */
export function evaluatePublicPresenceMatch(input: {
  url: string;
  title?: string;
  profile: BusinessProfile;
  siteLinkedProfileUrls?: readonly string[];
}): PublicPresenceMatch {
  const blob = `${input.title ?? ""} ${input.url}`.toLowerCase();
  const aliases = businessMentionAliases(input.profile.businessName, input.profile.domain);
  const hasName = textMentionsBusiness(blob, aliases);
  const hasDomain = urlOnBusinessDomain(input.url, input.profile.domain);
  const hasOffering = input.profile.offerings.some((o) => {
    const t = o.trim();
    if (t.length < 4) return false;
    const probe = t.toLowerCase().slice(0, Math.min(t.length, 14));
    return blob.includes(probe);
  });
  const areas = [
    input.profile.physicalLocation,
    ...input.profile.serviceAreas,
    input.profile.targetMarket.countryLabel,
  ]
    .map((a) => a?.trim())
    .filter((a): a is string => Boolean(a && a.length >= 3 && !/^(ישראל|israel|כל הארץ)$/i.test(a)));
  const hasLocation = areas.some((a) => blob.includes(a.toLowerCase()));
  const resultHandle = instagramProfileHandle(input.url);
  const siteHandles = new Set(
    (input.siteLinkedProfileUrls ?? [])
      .map((u) => instagramProfileHandle(u))
      .filter((h): h is string => Boolean(h)),
  );
  const hasHandleMatch = Boolean(resultHandle && siteHandles.has(resultHandle));
  const signals: string[] = [];
  if (hasName) signals.push("name");
  if (hasDomain) signals.push("domain");
  if (hasOffering) signals.push("offering");
  if (hasLocation) signals.push("location");
  if (hasHandleMatch) signals.push("handle");
  const score =
    (hasName ? 1 : 0) + (hasDomain ? 2 : 0) + (hasOffering ? 1 : 0) + (hasLocation ? 1 : 0) + (hasHandleMatch ? 2 : 0);
  const corroborated = hasOffering || hasLocation || hasHandleMatch || hasDomain;
  const verified = hasName && corroborated;
  return { score, verified, signals };
}

/** @deprecated Use evaluatePublicPresenceMatch — kept for tests comparing numeric hint. */
export function businessMatchScore(input: {
  url: string;
  title?: string;
  profile: BusinessProfile;
}): number {
  return evaluatePublicPresenceMatch(input).score;
}

function presenceDedupeKey(row: PublicProfileFinding): string {
  if (row.url) {
    const pk = presenceProfileKey(row.url, row.platform);
    if (pk) return pk;
    const norm = normalizePresenceUrl(row.url);
    if (norm) return norm;
  }
  return `platform:${row.platform}`;
}

function basePlatformName(platform: string): string {
  const idx = platform.indexOf(":");
  return (idx > 0 ? platform.slice(0, idx) : platform).trim();
}

const PRESENCE_STATUS_RANK: Record<PublicProfileFinding["status"], number> = {
  verified: 4,
  site_linked: 3,
  needs_verification: 2,
  blocked: 1,
  not_found: 0,
};

function mergePresenceRow(prev: PublicProfileFinding, row: PublicProfileFinding): PublicProfileFinding {
  const status =
    PRESENCE_STATUS_RANK[row.status] > PRESENCE_STATUS_RANK[prev.status] ? row.status : prev.status;
  return {
    ...prev,
    platform: prev.platform || row.platform,
    url: prev.url ?? row.url,
    status,
    presenceKind: row.presenceKind === "business_profile" ? row.presenceKind : prev.presenceKind ?? row.presenceKind,
    sourceType: prev.sourceType ?? row.sourceType,
    resultTitle: prev.resultTitle ?? row.resultTitle,
    linkedFromSite: Boolean(prev.linkedFromSite || row.linkedFromSite),
    verifiedInPublicSearch: Boolean(prev.verifiedInPublicSearch || row.verifiedInPublicSearch),
    evidence: [prev.evidence, row.evidence].filter(Boolean).join(" · "),
  };
}

export function mergePresenceFindings(rows: PublicProfileFinding[]): PublicProfileFinding[] {
  const byUrl = new Map<string, PublicProfileFinding>();
  for (const row of rows) {
    const key = presenceDedupeKey(row);
    const prev = byUrl.get(key);
    if (!prev) {
      byUrl.set(key, row);
      continue;
    }
    byUrl.set(key, mergePresenceRow(prev, row));
  }
  const platformsWithUrl = new Set(
    [...byUrl.values()]
      .filter((row) => row.url && row.status !== "not_found")
      .map((row) => basePlatformName(row.platform)),
  );
  return [...byUrl.values()].filter(
    (row) => !(row.status === "not_found" && platformsWithUrl.has(basePlatformName(row.platform))),
  );
}

export function dedupeByUrl<T extends { url: string | null }>(rows: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const row of rows) {
    const key = normalizePresenceUrl(row.url) ?? `__none__:${out.length}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row);
  }
  return out;
}