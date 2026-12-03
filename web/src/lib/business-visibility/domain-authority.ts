import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";
import {
  DomainAuthorityCacheSkip,
  useMemoryOnlyDomainAuthorityCache,
  withDomainAuthorityCache,
} from "./domain-authority-cache";
import { parseDataForSeoBacklinksSummary, type RawBacklinksResponse } from "./domain-authority-parse";
import { fetchLiveBacklinksSample, mockBacklinksSample } from "./domain-authority-backlinks-sample";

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
    rank: 41,
    backlinks: 186,
    referringDomains: 62,
    dofollow: 142,
    nofollow: 44,
    referringDomainsNofollow: 11,
    spamScore: 8,
    sampleLinks: mockBacklinksSample(domain, locale),
    note,
  };
}

async function fetchLiveBacklinksBundle(
  domain: string,
  locale: BusinessVisibilityLocale,
): Promise<DomainAuthorityReport> {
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
    const summary = parseDataForSeoBacklinksSummary(json, locale);
    if (!summary.available) return summary;

    const samples =
      (process.env.BUSINESS_VISIBILITY_BACKLINKS_SAMPLES ?? "true").trim().toLowerCase() !== "false"
        ? await fetchLiveBacklinksSample({ domain, login, password })
        : [];
    return { ...summary, sampleLinks: samples };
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
 * DataForSEO Backlinks when `BUSINESS_VISIBILITY_BACKLINKS=live` (never default in Production).
 * Successful responses only: Vercel Data Cache (24h) + in-flight dedup; failures are not cached.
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

  return withDomainAuthorityCache(input.domain, input.locale, () => fetchLiveDomainAuthority(input.domain, input.locale));
}

type DataCacheFn = (domain: string, locale: BusinessVisibilityLocale) => Promise<DomainAuthorityReport>;

declare global {
  // eslint-disable-next-line no-var
  var __bvDomainAuthorityDataCache: DataCacheFn | undefined;
}

async function fetchLiveDomainAuthority(
  domain: string,
  locale: BusinessVisibilityLocale,
): Promise<DomainAuthorityReport> {
  if (useMemoryOnlyDomainAuthorityCache()) {
    return fetchLiveBacklinksBundle(domain, locale);
  }

  if (!globalThis.__bvDomainAuthorityDataCache) {
    const { unstable_cache } = await import("next/cache");
    globalThis.__bvDomainAuthorityDataCache = unstable_cache(
      async (d: string, loc: BusinessVisibilityLocale) => {
        const report = await fetchLiveBacklinksBundle(d, loc);
        if (!report.available) throw new DomainAuthorityCacheSkip(report);
        return report;
      },
      ["bv-domain-authority-v1"],
      { revalidate: 86_400 },
    );
  }

  try {
    return await globalThis.__bvDomainAuthorityDataCache(domain, locale);
  } catch (err) {
    if (err instanceof DomainAuthorityCacheSkip) return err.report;
    throw err;
  }
}