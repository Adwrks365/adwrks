import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";
import { getCachedDomainAuthority, withDomainAuthorityCache } from "./domain-authority-cache";
import { parseDataForSeoBacklinksSummary, type RawBacklinksResponse } from "./domain-authority-parse";

const BACKLINKS_SUMMARY_URL = "https://api.dataforseo.com/v3/backlinks/summary/live";

/** Mock / offline summary — no paid API. */
export function mockDomainAuthority(domain: string, locale: BusinessVisibilityLocale): DomainAuthorityReport {
  const bare = domain.replace(/^www\./i, "");
  const note =
    locale === "en"
      ? `Illustrative domain-authority sample for ${bare} (mock — not live DataForSEO).`
      : `דוגמת סמכות דומיין ל־${bare} (mock — לא מ־DataForSEO חי).`;
  return {
    available: true,
    provider: "mock",
    rank: null,
    backlinks: null,
    referringDomains: null,
    dofollow: null,
    nofollow: null,
    spamScore: null,
    sampleLinks: [],
    note,
  };
}

async function fetchLiveBacklinksSummary(domain: string, locale: BusinessVisibilityLocale): Promise<DomainAuthorityReport> {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  const mode = (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase();
  if (!login || !password || mode !== "live") {
    return {
      available: false,
      provider: "unavailable",
      note:
        locale === "en"
          ? "Backlinks / domain rank were not fetched for this report (API not enabled)."
          : "סמכות דומיין וקישורים לא נמשכו לדוח זה (ה-API לא הופעל).",
    };
  }

  try {
    const target = domain.replace(/^www\./i, "");
    const res = await fetch(BACKLINKS_SUMMARY_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        {
          target,
          include_subdomains: true,
          rank_scale: "one_hundred",
        },
      ]),
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) {
      return {
        available: false,
        provider: "unavailable",
        note:
          locale === "en"
            ? `Backlinks HTTP ${res.status} — domain metrics not shown.`
            : `Backlinks HTTP ${res.status} — מדדי דומיין לא מוצגים.`,
      };
    }
    const json = (await res.json()) as RawBacklinksResponse;
    return parseDataForSeoBacklinksSummary(json, locale);
  } catch {
    return {
      available: false,
      provider: "unavailable",
      note:
        locale === "en"
          ? "Backlinks check timed out or failed."
          : "בדיקת קישורים נכשלה או חרגה מזמן.",
    };
  }
}

/**
 * DataForSEO Backlinks summary when `BUSINESS_VISIBILITY_BACKLINKS=live` (never default in Production).
 * 24h cache per domain; inflight deduplication.
 */
export async function fetchDomainAuthority(input: {
  domain: string;
  locale: BusinessVisibilityLocale;
  useMock?: boolean;
}): Promise<DomainAuthorityReport> {
  if (input.useMock) return mockDomainAuthority(input.domain, input.locale);

  const mode = (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase();
  if (mode !== "live") {
    return {
      available: false,
      provider: "unavailable",
      note:
        input.locale === "en"
          ? "Backlinks / domain rank were not fetched for this report (API not enabled)."
          : "סמכות דומיין וקישורים לא נמשכו לדוח זה (ה-API לא הופעל).",
    };
  }

  const cached = getCachedDomainAuthority(input.domain);
  if (cached) return cached;

  return withDomainAuthorityCache(input.domain, () => fetchLiveBacklinksSummary(input.domain, input.locale));
}