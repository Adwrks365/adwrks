import type { BusinessVisibilityLocale, DomainAuthorityReport } from "./types";

const DATAFORSEO_TASK_OK = 20000;

export type RawBacklinksResponse = {
  status_code?: number;
  tasks?: {
    status_code?: number;
    status_message?: string;
    result?: {
      target?: string;
      rank?: number;
      backlinks?: number;
      referring_domains?: number;
      referring_main_domains?: number;
      referring_pages?: number;
      referring_ips?: number;
      dofollow?: number;
      nofollow?: number;
      backlinks_spam_score?: number;
      broken_backlinks?: number;
      broken_pages?: number;
      referring_domains_nofollow?: number;
      referring_links_tld?: Record<string, number>;
    }[];
  }[];
};

export function parseDataForSeoBacklinksSummary(
  json: RawBacklinksResponse,
  locale: BusinessVisibilityLocale,
): DomainAuthorityReport {
  const en = locale === "en";
  const apiStatus = json.status_code;
  if (apiStatus != null && apiStatus !== DATAFORSEO_TASK_OK) {
    return {
      available: false,
      provider: "unavailable",
      note: en
        ? `Backlinks API status ${apiStatus} — domain metrics not shown.`
        : `סטטוס Backlinks API ${apiStatus} — מדדי דומיין לא מוצגים.`,
    };
  }

  const task = json.tasks?.[0];
  if (!task) {
    return {
      available: false,
      provider: "unavailable",
      note: en ? "No backlinks task in provider response." : "לא התקבלה משימת backlink בתגובת הספק.",
    };
  }

  if (task.status_code != null && task.status_code !== DATAFORSEO_TASK_OK) {
    return {
      available: false,
      provider: "unavailable",
      note: en
        ? `Backlinks task failed (${task.status_code}): ${task.status_message ?? "unknown"}`
        : `משימת backlinks נכשלה (${task.status_code}): ${task.status_message ?? "לא ידוע"}`,
    };
  }

  const summary = task.result?.[0];
  if (!summary) {
    return {
      available: false,
      provider: "unavailable",
      note: en ? "No backlink summary in provider response." : "לא התקבל סיכום קישורים בתגובת הספק.",
    };
  }

  const rank = typeof summary.rank === "number" ? summary.rank : null;
  const backlinks = typeof summary.backlinks === "number" ? summary.backlinks : null;
  const referringDomains =
    typeof summary.referring_domains === "number"
      ? summary.referring_domains
      : typeof summary.referring_main_domains === "number"
        ? summary.referring_main_domains
        : null;
  const dofollow = typeof summary.dofollow === "number" ? summary.dofollow : null;
  const nofollow = typeof summary.nofollow === "number" ? summary.nofollow : null;
  const referringDomainsNofollow =
    typeof summary.referring_domains_nofollow === "number" ? summary.referring_domains_nofollow : null;
  const spamScore =
    typeof summary.backlinks_spam_score === "number" ? summary.backlinks_spam_score : null;

  const hasMetrics = rank != null || backlinks != null || referringDomains != null;
  if (!hasMetrics) {
    return {
      available: false,
      provider: "unavailable",
      note: en ? "Backlinks summary had no usable metrics." : "בסיכום הקישורים לא היו מדדים שמישים.",
    };
  }

  return {
    available: true,
    provider: "dataforseo",
    rank,
    backlinks,
    referringDomains,
    dofollow,
    nofollow,
    referringDomainsNofollow,
    spamScore,
    sampleLinks: [],
    note: en
      ? "Domain metrics from DataForSEO Backlinks summary (rank scale 0–100)."
      : "מדדי דומיין מסיכום Backlinks של DataForSEO (סולם דירוג 0–100).",
  };
}