import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";
import {
  cacheKey,
  DomainAuthorityCacheSkip,
  useMemoryOnlyDomainAuthorityCache,
  withDomainAuthorityCache,
} from "./domain-authority-cache";
import { parseDataForSeoBacklinksSummary, type RawBacklinksResponse } from "./domain-authority-parse";
import { fetchLiveBacklinksSample } from "./domain-authority-backlinks-sample";

const BACKLINKS_SUMMARY_URL = "https://api.dataforseo.com/v3/backlinks/summary/live";

/** Verify against the DataForSEO pricing page (~$0.02/summary). Spend managed off-platform by owner. */
export const DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD = 0.02002;

function dataForSeoCredentialsConfigured(): boolean {
  return Boolean(
    process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim(),
  );
}

/**
 * Backlinks **summary** endpoint only (rank 0–100, inbound links, referring domains).
 * Default: enabled when DataForSEO credentials are set. Set `BUSINESS_VISIBILITY_BACKLINKS=off` to disable.
 * Full backlink lists require `BUSINESS_VISIBILITY_BACKLINKS_SAMPLES=true` (extra API; off by default).
 */
export function backlinksSummaryEnabled(): boolean {
  const mode = (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase();
  if (mode === "off" || mode === "false" || mode === "0") return false;
  if (!dataForSeoCredentialsConfigured()) return false;
  return true;
}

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
    sampleLinks: [],
    note,
  };
}

async function fetchLiveBacklinksSummary(domain: string, locale: BusinessVisibilityLocale): Promise<DomainAuthorityReport> {
  const login = process.env.DATAFORSEO_LOGIN!.trim();
  const password = process.env.DATAFORSEO_PASSWORD!.trim();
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

  const samplesEnabled =
    (process.env.BUSINESS_VISIBILITY_BACKLINKS_SAMPLES ?? "false").trim().toLowerCase() === "true";
  const samples = samplesEnabled ? await fetchLiveBacklinksSample({ domain, login, password }) : [];

  return {
    ...summary,
    sampleLinks: samples,
    dofollow: null,
    nofollow: null,
    referringDomainsNofollow: null,
    spamScore: null,
  };
}

/**
 * DataForSEO Backlinks summary with 24h per-domain cache and in-flight dedup (see domain-authority-cache).
 */
export async function fetchDomainAuthority(input: {
  domain: string;
  locale: BusinessVisibilityLocale;
  useMock?: boolean;
}): Promise<DomainAuthorityReport> {
  if (input.useMock) return mockDomainAuthority(input.domain, input.locale);

  if (!backlinksSummaryEnabled()) {
    return {
      available: false,
      provider: "unavailable",
      note:
        input.locale === "en"
          ? "Authority and inbound-link metrics are not included in this check."
          : "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.",
    };
  }

  return withDomainAuthorityCache(input.domain, input.locale, () =>
    fetchLiveDomainAuthorityCached(input.domain, input.locale),
  );
}

function localizeDomainAuthorityNotes(report: DomainAuthorityReport, locale: BusinessVisibilityLocale): DomainAuthorityReport {
  if (!report.available) {
    return {
      ...report,
      note:
        locale === "en"
          ? "Authority and inbound-link metrics are not included in this check."
          : "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.",
    };
  }
  if (report.provider === "mock") return report;
  return {
    ...report,
    note:
      locale === "en"
        ? "Domain metrics from DataForSEO Backlinks summary (rank scale 0–100)."
        : "מדדי דומיין מסיכום Backlinks של DataForSEO (סולם דירוג 0–100).",
  };
}

async function fetchLiveDomainAuthorityCached(
  domain: string,
  locale: BusinessVisibilityLocale,
): Promise<DomainAuthorityReport> {
  if (useMemoryOnlyDomainAuthorityCache()) {
    return localizeDomainAuthorityNotes(await fetchLiveBacklinksSummary(domain, locale), locale);
  }

  const { unstable_cache } = await import("next/cache");
  const keyed = unstable_cache(
    async () => {
      const report = await fetchLiveBacklinksSummary(domain, "he");
      if (!report.available) throw new DomainAuthorityCacheSkip(report);
      return report;
    },
    ["bv-da-v2", cacheKey(domain)],
    { revalidate: 86_400 },
  );

  try {
    return localizeDomainAuthorityNotes(await keyed(), locale);
  } catch (err) {
    if (err instanceof DomainAuthorityCacheSkip) return err.report;
    throw err;
  }
}