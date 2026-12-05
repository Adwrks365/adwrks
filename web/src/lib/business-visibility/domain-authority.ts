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

/** Verify against the DataForSEO pricing page before enabling `BUSINESS_VISIBILITY_BACKLINKS=live`. */
export const DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD = 0.02002;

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
          ? "Authority and inbound-link metrics are not included in this check."
          : "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.",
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

    const samplesEnabled = (process.env.BUSINESS_VISIBILITY_BACKLINKS_SAMPLES ?? "false").trim().toLowerCase() === "true";
    const samples = samplesEnabled ? await fetchLiveBacklinksSample({ domain, login, password }) : [];
    return { ...summary, sampleLinks: samples, dofollow: null, nofollow: null, referringDomainsNofollow: null, spamScore: null };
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
          ? "Authority and inbound-link metrics are not included in this check."
          : "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.",
    };
  }

  return withDomainAuthorityCache(input.domain, input.locale, () =>
    fetchLiveDomainAuthority(input.domain, input.locale),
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

async function fetchLiveDomainAuthority(
  domain: string,
  locale: BusinessVisibilityLocale,
): Promise<DomainAuthorityReport> {
  if (useMemoryOnlyDomainAuthorityCache()) {
    return localizeDomainAuthorityNotes(await fetchLiveBacklinksBundle(domain, locale), locale);
  }

  const { unstable_cache } = await import("next/cache");
  const keyed = unstable_cache(
    async () => {
      const report = await fetchLiveBacklinksBundle(domain, "he");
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