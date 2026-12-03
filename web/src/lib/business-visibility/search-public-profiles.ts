import { isGoogleMapsProfileUrl } from "../site-check/google-maps-profile";
import type { BusinessProfile, PublicProfileFinding } from "./types";
import type { BusinessVisibilityLocale } from "./types";
import { resolveSerpUrl } from "@/lib/search-visibility/goto-url";
import {
  DATAFORSEO_REQUEST_TIMEOUT_MS,
  dataforSeoOrganicTaskBase,
} from "@/lib/search-visibility/dataforseo-request-options";

const API_URL = "https://api.dataforseo.com/v3/serp/google/organic/live/advanced";

const LOCATION_CODES: Record<string, number> = {
  IL: 2376,
  US: 2840,
  GB: 2826,
  DE: 2276,
};

type SerpItem = { type?: string; url?: string; title?: string };

function domainInUrl(url: string, domain: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
    const target = domain.replace(/^www\./i, "").toLowerCase();
    return host === target || host.endsWith(`.${target}`);
  } catch {
    return false;
  }
}

function classifyUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    if (isGoogleMapsProfileUrl(parsed)) return "Google Maps";
  } catch {
    return null;
  }
  if (/linkedin\.com\/(company|showcase)\//i.test(url)) return "LinkedIn";
  if (/facebook\.com\//i.test(url)) return "Facebook";
  if (/instagram\.com\//i.test(url)) return "Instagram";
  if (/g2\.com\//i.test(url)) return "G2";
  if (/youtube\.com\//i.test(url)) return "YouTube";
  if (/yelp\.com\//i.test(url)) return "Yelp";
  if (/tripadvisor\./i.test(url)) return "Tripadvisor";
  if (/b144\.co\.il\//i.test(url)) return "b144";
  if (/zap\.co\.il\//i.test(url)) return "Zap";
  if (/wikipedia\.org\//i.test(url)) return "Wikipedia";
  if (/crunchbase\.com\//i.test(url)) return "Crunchbase";
  if (/trustpilot\.com\//i.test(url)) return "Trustpilot";
  if (/tiktok\.com\/@/i.test(url)) return "TikTok";
  if (/x\.com\/|twitter\.com\//i.test(url)) return "X";
  return "Web";
}

export type PublicProfileSearchResult = {
  enabled: boolean;
  note: string;
  findings: PublicProfileFinding[];
  possibleMatches: PublicProfileFinding[];
};

export async function searchPublicProfiles(input: {
  locale: BusinessVisibilityLocale;
  profile: BusinessProfile;
}): Promise<PublicProfileSearchResult> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  const offline =
    input.locale === "en"
      ? "This check covered only profiles linked from the website. Public profile search was not available."
      : "הבדיקה כיסתה רק פרופילים שקושרו מהאתר. חיפוש פרופילים ציבורי לא היה זמין.";

  if (!login || !password) {
    return { enabled: false, note: offline, findings: [], possibleMatches: [] };
  }

  const location = LOCATION_CODES[input.profile.targetMarket.countryCode] ?? LOCATION_CODES.IL!;
  const name = input.profile.businessName ?? input.profile.domain;
  const queries = [`${name} ${input.profile.targetMarket.countryLabel}`, `${input.profile.domain}`];

  const verified: PublicProfileFinding[] = [];
  const possible: PublicProfileFinding[] = [];
  const seenPlatforms = new Set<string>();

  const responses = await Promise.all(
    queries.map(async (query) => {
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify([
            dataforSeoOrganicTaskBase({
              keyword: query,
              location_code: location,
              language_code: input.profile.targetMarket.searchLanguage === "en" ? "en" : "he",
              device: "mobile",
              depth: 10,
            }),
          ]),
          signal: AbortSignal.timeout(DATAFORSEO_REQUEST_TIMEOUT_MS),
        });
        if (!res.ok) return null;
        const json = (await res.json()) as { tasks?: { result?: { items?: SerpItem[] }[] }[] };
        const result = json.tasks?.[0]?.result?.[0];
        return result ? { query, items: result.items ?? [] } : null;
      } catch {
        return null;
      }
    }),
  );

  let answeredQueries = 0;
  let unresolvedLinks = 0;
  for (const response of responses) {
    if (!response) continue;
    answeredQueries += 1;
    const { query } = response;
    for (const item of response.items) {
      if (!item.url) continue;
      const resolved = resolveSerpUrl(item.url);
      if (resolved.unresolved) {
        unresolvedLinks += 1;
        continue;
      }
      const platform = classifyUrl(resolved.url);
      if (!platform || seenPlatforms.has(platform)) continue;
      seenPlatforms.add(platform);
      const domainMatch = domainInUrl(resolved.url, input.profile.domain);
      const finding: PublicProfileFinding = {
        platform,
        url: resolved.url,
        status: domainMatch ? "verified" : "needs_verification",
        presenceKind: domainMatch ? "inbound_link" : "unverified_match",
        sourceType: platform,
        evidence:
          input.locale === "en"
            ? `Public search (“${query}”) — ${domainMatch ? "domain match" : "name/field match only"}`
            : `חיפוש ציבורי («${query}») — ${domainMatch ? "התאמת דומיין" : "התאמת שם/תחום בלבד"}`,
      };
      if (domainMatch) verified.push(finding);
      else possible.push(finding);
    }
  }

  if (answeredQueries === 0) return { enabled: false, note: offline, findings: [], possibleMatches: [] };

  const unresolvedNote =
    unresolvedLinks > 0
      ? input.locale === "en"
        ? ` ${unresolvedLinks} search result link(s) were redirects with no identifiable destination and were not used.`
        : ` ${unresolvedLinks} קישורים בתוצאות החיפוש היו הפניות שלא ניתן לזהות את יעדן, ולא נעשה בהם שימוש.`
      : "";
  const note =
    (input.locale === "en"
      ? "Public profile search ran in addition to links found on the site."
      : "בוצע גם חיפוש ציבורי, בנוסף לקישורים מהאתר.") + unresolvedNote;

  return { enabled: true, note, findings: verified, possibleMatches: possible };
}

export function mergeProfileFindings(
  fromSite: PublicProfileFinding[],
  fromSearch: PublicProfileSearchResult,
): { profiles: PublicProfileFinding[]; note: string } {
  const merged = new Map(fromSite.map((row) => [row.platform, row]));
  for (const row of [...fromSearch.findings, ...fromSearch.possibleMatches]) {
    const existing = merged.get(row.platform);
    if (!existing || existing.status === "not_found" || row.status === "verified") {
      if (existing?.status !== "verified") merged.set(row.platform, row);
    }
  }

  return { profiles: [...merged.values()], note: fromSearch.note };
}
