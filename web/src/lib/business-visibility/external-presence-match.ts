import { businessMentionAliases, textMentionsBusiness } from "./mention-aliases";
import type { BusinessProfile, PublicProfileFinding } from "./types";

export function normalizePresenceUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./i, "").toLowerCase();
    const path = u.pathname.replace(/\/+$/, "").toLowerCase() || "/";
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
  const signals: string[] = [];
  if (hasName) signals.push("name");
  if (hasDomain) signals.push("domain");
  if (hasOffering) signals.push("offering");
  const score = (hasName ? 1 : 0) + (hasDomain ? 2 : 0) + (hasOffering ? 1 : 0);
  const verified = hasName && (hasDomain || hasOffering);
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

export function mergePresenceFindings(rows: PublicProfileFinding[]): PublicProfileFinding[] {
  const byUrl = new Map<string, PublicProfileFinding>();
  for (const row of rows) {
    const key = normalizePresenceUrl(row.url) ?? `platform:${row.platform}`;
    const prev = byUrl.get(key);
    if (!prev) {
      byUrl.set(key, row);
      continue;
    }
    if (prev.status !== "verified" && row.status === "verified") {
      byUrl.set(key, row);
    } else if (prev.status === row.status && (row.evidence?.length ?? 0) > (prev.evidence?.length ?? 0)) {
      byUrl.set(key, row);
    }
  }
  const platformsWithUrl = new Set(
    [...byUrl.values()].filter((row) => row.url && row.status !== "not_found").map((row) => row.platform),
  );
  return [...byUrl.values()].filter((row) => !(row.status === "not_found" && platformsWithUrl.has(row.platform)));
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