import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";
import {
  cacheKey,
  DomainAuthorityCacheSkip,
  useMemoryOnlyDomainAuthorityCache,
  withDomainAuthorityCache,
} from "./domain-authority-cache";
import {
  diagnoseBacklinksSummaryParse,
  parseDataForSeoBacklinksSummary,
  type RawBacklinksResponse,
} from "./domain-authority-parse";
import { fetchLiveBacklinksSample } from "./domain-authority-backlinks-sample";
import { domainAuthorityNoDataForDomainNote } from "./domain-authority-labels";
import { readDataForSeoTaskMeta, type RawDataForSeoJson } from "@/lib/search-visibility/dataforseo-response";
import { logDataForSeoServerEvent } from "@/lib/search-visibility/dataforseo-server-log";
import { visibilityToolId } from "@/lib/search-visibility/visibility-budget-config";

const BACKLINKS_SUMMARY_URL = "https://api.dataforseo.com/v3/backlinks/summary/live";
const BACKLINKS_SUMMARY_ENDPOINT = "backlinks/summary/live";

/** Verify against the DataForSEO pricing page (~$0.02/summary). Spend managed off-platform by owner. */
export const DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD = 0.02002;

export function domainAuthorityNotIncludedNote(locale: BusinessVisibilityLocale): string {
  return locale === "en"
    ? "Authority and inbound-link metrics are not included in this check."
    : "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.";
}

/** API failure, timeout, or parse error — report continues without domain metrics. */
export function domainAuthorityUnavailableNowNote(locale: BusinessVisibilityLocale): string {
  return locale === "en"
    ? "Site authority metrics aren't available right now. The rest of your report is shown below."
    : "מדדי סמכות האתר אינם זמינים כרגע. שאר ממצאי הדוח מוצגים כרגיל.";
}

export function domainAuthorityTransientFailure(locale: BusinessVisibilityLocale): DomainAuthorityReport {
  return {
    available: false,
    provider: "unavailable",
    note: domainAuthorityUnavailableNowNote(locale),
  };
}

function dataForSeoCredentialsConfigured(): boolean {
  return Boolean(
    process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim(),
  );
}

/**
 * Backlinks **summary** endpoint only (rank 0–100, inbound links, referring domains).
 * **Free check:** off unless `BUSINESS_VISIBILITY_BACKLINKS=on` (professional / internal runs only).
 * Full backlink lists require `BUSINESS_VISIBILITY_BACKLINKS_SAMPLES=true` (extra API; off by default).
 */
export function backlinksSummaryEnabled(): boolean {
  const mode = (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase();
  if (mode !== "on" && mode !== "true" && mode !== "1") return false;
  if (visibilityToolId() === "visibility_free") return false;
  if (visibilityToolId() === "qa") return false;
  if (!dataForSeoCredentialsConfigured()) return false;
  return visibilityToolId() === "visibility_pro";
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

async function fetchLiveBacklinksSummary(
  domain: string,
  locale: BusinessVisibilityLocale,
  checkId?: string,
): Promise<DomainAuthorityReport> {
  const login = process.env.DATAFORSEO_LOGIN!.trim();
  const password = process.env.DATAFORSEO_PASSWORD!.trim();
  const target = domain.replace(/^www\./i, "");

  try {
    const t0 = Date.now();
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

    const durationMs = Date.now() - t0;
    const json = (await res.json()) as RawBacklinksResponse & RawDataForSeoJson;
    const meta = readDataForSeoTaskMeta(json);

    if (!res.ok) {
      logDataForSeoServerEvent("backlinks-summary", {
        checkId,
        endpoint: BACKLINKS_SUMMARY_ENDPOINT,
        durationMs,
        httpStatus: res.status,
        ...meta,
        failureReason: `http_${res.status}`,
        extra: { target },
      });
      return domainAuthorityTransientFailure(locale);
    }

    const parseDiag = diagnoseBacklinksSummaryParse(json);
    const summary = parseDataForSeoBacklinksSummary(json, locale);
    if (!summary.available) {
      const failureReason =
        parseDiag.parseFailure === "provider_empty_index"
          ? "provider_empty_index"
          : parseDiag.parseFailure === "no_numeric_metrics"
            ? "parse_no_numeric_metrics"
            : "parse_unavailable";
      logDataForSeoServerEvent("backlinks-summary", {
        checkId,
        endpoint: BACKLINKS_SUMMARY_ENDPOINT,
        durationMs,
        httpStatus: res.status,
        ...meta,
        failureReason,
        extra: {
          target,
          resultCount: parseDiag.resultCount,
          rowKeys: parseDiag.rowKeys.join(","),
          fieldTypes: JSON.stringify(parseDiag.fieldTypes),
          parseFailure: parseDiag.parseFailure,
        },
      });
      if (parseDiag.parseFailure === "provider_empty_index" || parseDiag.parseFailure === "no_result_row") {
        return {
          ...summary,
          available: false,
          note: domainAuthorityNoDataForDomainNote(locale),
        };
      }
      return { ...summary, note: domainAuthorityUnavailableNowNote(locale) };
    }

    logDataForSeoServerEvent("backlinks-summary", {
      checkId,
      endpoint: BACKLINKS_SUMMARY_ENDPOINT,
      durationMs,
      httpStatus: res.status,
      ...meta,
      failureReason: null,
      extra: {
        target,
        rank: summary.rank ?? null,
        backlinks: summary.backlinks ?? null,
        referringDomains: summary.referringDomains ?? null,
      },
    });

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
  } catch (err) {
    logDataForSeoServerEvent("backlinks-summary", {
      checkId,
      endpoint: BACKLINKS_SUMMARY_ENDPOINT,
      durationMs: 0,
      httpStatus: null,
      failureReason: err instanceof Error ? err.name : "fetch_error",
      extra: { target },
    });
    return domainAuthorityTransientFailure(locale);
  }
}

/**
 * DataForSEO Backlinks summary with 24h per-domain cache and in-flight dedup (see domain-authority-cache).
 */
export async function fetchDomainAuthority(input: {
  domain: string;
  locale: BusinessVisibilityLocale;
  useMock?: boolean;
  checkId?: string;
}): Promise<DomainAuthorityReport> {
  if (input.useMock) return mockDomainAuthority(input.domain, input.locale);

  if (!backlinksSummaryEnabled()) {
    return {
      available: false,
      provider: "unavailable",
      note: domainAuthorityNotIncludedNote(input.locale),
    };
  }

  try {
    return await withDomainAuthorityCache(input.domain, input.locale, () =>
      fetchLiveDomainAuthorityCached(input.domain, input.locale, input.checkId),
    );
  } catch {
    return domainAuthorityTransientFailure(input.locale);
  }
}

function localizeDomainAuthorityNotes(report: DomainAuthorityReport, locale: BusinessVisibilityLocale): DomainAuthorityReport {
  if (!report.available) {
    if (report.provider === "mock") return report;
    return {
      ...report,
      note: domainAuthorityUnavailableNowNote(locale),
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
  checkId?: string,
): Promise<DomainAuthorityReport> {
  if (useMemoryOnlyDomainAuthorityCache()) {
    try {
      return localizeDomainAuthorityNotes(await fetchLiveBacklinksSummary(domain, locale, checkId), locale);
    } catch {
      return domainAuthorityTransientFailure(locale);
    }
  }

  const { unstable_cache } = await import("next/cache");
  const keyed = unstable_cache(
    async () => {
      try {
        const report = await fetchLiveBacklinksSummary(domain, "he", checkId);
        if (!report.available) throw new DomainAuthorityCacheSkip(report);
        return report;
      } catch (err) {
        if (err instanceof DomainAuthorityCacheSkip) throw err;
        throw new DomainAuthorityCacheSkip(domainAuthorityTransientFailure("he"));
      }
    },
    ["bv-da-v2", cacheKey(domain)],
    { revalidate: 86_400 },
  );

  try {
    return localizeDomainAuthorityNotes(await keyed(), locale);
  } catch (err) {
    if (err instanceof DomainAuthorityCacheSkip) {
      return localizeDomainAuthorityNotes(err.report, locale);
    }
    return domainAuthorityTransientFailure(locale);
  }
}