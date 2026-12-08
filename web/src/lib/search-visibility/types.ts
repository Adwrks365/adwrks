export type SearchVisibilityLocale = "he" | "en";

export type AiOverviewStatus =
  | "not_shown"
  | "shown_site_not_cited"
  | "shown_site_cited"
  | "unverified";

export type VisibilityRow = {
  query: string;
  organicPosition: number | null;
  organicUrl: string | null;
  organicPageLabel: string | null;
  organicPageNumber: number | null;
  aiStatus: AiOverviewStatus;
  organicDepthChecked: number;
  aiCitationUrl?: string | null;
  partialError?: string;
  /**
   * Site not matched, but some results within depth were redirects with no identifiable
   * destination — "not found" cannot be concluded.
   */
  organicUnverified?: boolean;
  unresolvedOrganic?: number;
  /** Google local-pack size when the provider returned one. Not a rank. */
  localPackCount?: number;
  providerTrace?: ProviderTrace;
};

/** What was actually sent to and returned by the SERP provider — for comparing against rank trackers. */
export type ProviderTrace = {
  taskId: string | null;
  keyword: string;
  locationCode: number;
  languageCode: string;
  device: "mobile" | "desktop";
  checkUrl: string | null;
  topOrganic: Array<{ rankGroup: number; domain: string; url: string; unresolved?: boolean; fromWeb?: boolean }>;
  resolveGotoUrls: boolean;
  resolvePoisonedResults?: boolean;
  /** Organic rows whose `checks` include `from_web` after poisoned-SERP correction. */
  poisonedCorrectedCount?: number;
  /** DataForSEO task envelope when the API answers (including provider_task_error). */
  taskStatusCode?: number;
  taskStatusMessage?: string;
};

export type VisibilityInsight = {
  headline: string;
  detail: string;
  recommendedStep: string;
};

export type SearchVisibilityReport = {
  ok: true;
  partial: boolean;
  provider: "mock" | "dataforseo" | "scrapingdog";
  isDemoData: boolean;
  checkedAt: string;
  country: string;
  /** Human label for where organic SERP was checked — matches provider location_code. */
  locationLabel: string;
  /** DataForSEO location_code sent (or mock equivalent). */
  providerLocationCode: number;
  searchGranularity: "city" | "country";
  language: string;
  /** Display label for search language (e.g. עברית). */
  languageLabel: string;
  device: "mobile" | "desktop";
  rows: VisibilityRow[];
  insight: VisibilityInsight;
  leadAppendix: string;
  /** Sum of DataForSEO `cost` fields when provider=dataforseo */
  providerCostUsd?: number | null;
  /** How to interpret provider SERP vs manual search (built before traces are stripped). */
  organicSamplingNote?: string | null;
};

export type SearchVisibilityError = {
  ok: false;
  message: "unavailable" | "daily_limit" | "invalid_body" | "invalid_queries";
  limit?: number;
  remaining?: number;
};