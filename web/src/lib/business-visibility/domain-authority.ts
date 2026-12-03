import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";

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

/**
 * DataForSEO Backlinks summary when credentials exist and BUSINESS_VISIBILITY_BACKLINKS=live.
 * Otherwise returns unavailable (no fabricated zeros).
 */
export async function fetchDomainAuthority(input: {
  domain: string;
  locale: BusinessVisibilityLocale;
  useMock?: boolean;
}): Promise<DomainAuthorityReport> {
  if (input.useMock) return mockDomainAuthority(input.domain, input.locale);

  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  const mode = (process.env.BUSINESS_VISIBILITY_BACKLINKS ?? "").trim().toLowerCase();
  if (!login || !password || mode !== "live") {
    return {
      available: false,
      provider: "unavailable",
      note:
        input.locale === "en"
          ? "Backlinks / domain rank were not fetched for this report (API not enabled)."
          : "סמכות דומיין וקישורים לא נמשכו לדוח זה (ה-API לא הופעל).",
    };
  }

  try {
    const target = input.domain.replace(/^www\./i, "");
    const res = await fetch(BACKLINKS_SUMMARY_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${login}:${password}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([{ target, include_subdomains: true }]),
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) {
      return {
        available: false,
        provider: "unavailable",
        note:
          input.locale === "en"
            ? "Backlinks provider returned an error; domain rank not shown."
            : "ספק הקישורים החזיר שגיאה; דירוג דומיין לא מוצג.",
      };
    }
    const json = (await res.json()) as {
      tasks?: { result?: { items?: Record<string, unknown>[] }[] }[];
    };
    const item = json.tasks?.[0]?.result?.[0]?.items?.[0] as
      | {
          rank?: number;
          backlinks?: number;
          referring_domains?: number;
          referring_main_domains?: number;
          dofollow?: number;
          nofollow?: number;
          broken_backlinks?: number;
        }
      | undefined;
    if (!item) {
      return {
        available: false,
        provider: "unavailable",
        note:
          input.locale === "en"
            ? "No backlink summary returned for this domain."
            : "לא התקבל סיכום קישורים לדומיין זה.",
      };
    }
    return {
      available: true,
      provider: "dataforseo",
      rank: typeof item.rank === "number" ? item.rank : null,
      backlinks: typeof item.backlinks === "number" ? item.backlinks : null,
      referringDomains:
        typeof item.referring_domains === "number"
          ? item.referring_domains
          : typeof item.referring_main_domains === "number"
            ? item.referring_main_domains
            : null,
      dofollow: typeof item.dofollow === "number" ? item.dofollow : null,
      nofollow: typeof item.nofollow === "number" ? item.nofollow : null,
      spamScore: null,
      sampleLinks: [],
      note:
        input.locale === "en"
          ? "Domain metrics from DataForSEO Backlinks summary."
          : "מדדי דומיין מסיכום Backlinks של DataForSEO.",
    };
  } catch {
    return {
      available: false,
      provider: "unavailable",
      note:
        input.locale === "en"
          ? "Backlinks check timed out or failed."
          : "בדיקת קישורים נכשלה או חרגה מזמן.",
    };
  }
}