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

/** Score 0–3: domain in URL, business name in title/URL, service area hint. */
export function businessMatchScore(input: {
  url: string;
  title?: string;
  profile: BusinessProfile;
}): number {
  let score = 0;
  if (urlOnBusinessDomain(input.url, input.profile.domain)) score += 1;
  const blob = `${input.title ?? ""} ${input.url}`;
  if (textMentionsBusiness(blob, businessMentionAliases(input.profile.businessName, input.profile.domain))) {
    score += 1;
  }
  const area = input.profile.serviceAreas[0]?.trim();
  if (area && area.length >= 3 && blob.toLowerCase().includes(area.toLowerCase())) score += 1;
  return score;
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