import type { SiteCheckCopy } from "@/lib/pages/site-check/copy";
import type { FetchFailureReason } from "@/lib/site-check/fetch-page";

export type ScanErrorPayload = {
  message?: string;
  normalizedUrl?: string;
  finalUrl?: string;
  fetchReason?: FetchFailureReason;
  httpStatus?: number;
};

const TARGET_BLOCK_STATUSES = new Set([401, 403, 406, 451]);

export function targetBlockedScan(status: number | undefined): boolean {
  return typeof status === "number" && TARGET_BLOCK_STATUSES.has(status);
}

/** User-facing scan failure. Status codes stay out of this string. */
export function scanErrorMessage(copy: SiteCheckCopy, data: ScanErrorPayload): string {
  if (data.message === "invalid_url") return copy.errorInvalid;
  if (data.message === "daily_limit") return copy.errorLimit;
  if (data.message === "service_unavailable" || data.message === "unavailable") return copy.errorService;
  if (data.fetchReason === "http" && data.httpStatus === 429) return copy.errorRateLimited;
  if (data.fetchReason === "http" && targetBlockedScan(data.httpStatus)) return copy.errorScanBlocked;
  if (data.message === "home_unreadable") {
    /* fall through to fetch-specific copy */
  } else if (data.message && data.message !== "home_unreadable") {
    return copy.errorGeneric;
  }
  const byFetch: Partial<Record<FetchFailureReason, string>> = {
    dns: copy.errorDns,
    timeout: copy.errorTimeout,
    blocked: copy.errorBlocked,
    not_html: copy.errorNotHtml,
    empty: copy.errorEmpty,
    http: copy.errorHttp,
  };
  return (data.fetchReason ? byFetch[data.fetchReason] : undefined) ?? copy.errorUnread;
}
