import type { SearchVisibilityReport, VisibilityRow } from "./types";

export const PROVIDER_TRACE_LOG_TAG = "[visibility-provider-trace]";

export type ProviderTraceLogEntry = {
  checkId: string;
  scope: "business-visibility" | "search-visibility";
  provider: SearchVisibilityReport["provider"];
  isDemoData: boolean;
  checkedAt: string;
  locationLabel: string;
  providerLocationCode: number;
  searchGranularity: SearchVisibilityReport["searchGranularity"];
  language: string;
  device: SearchVisibilityReport["device"];
  query: string;
  reported: Pick<
    VisibilityRow,
    "organicPosition" | "organicUrl" | "organicDepthChecked" | "aiStatus" | "partialError" | "organicUnverified" | "unresolvedOrganic"
  >;
  trace: VisibilityRow["providerTrace"] | null;
};

export function providerTraceLogEntries(
  report: SearchVisibilityReport,
  meta: { checkId: string; scope: ProviderTraceLogEntry["scope"] },
): ProviderTraceLogEntry[] {
  return report.rows.map((row) => ({
    checkId: meta.checkId,
    scope: meta.scope,
    provider: report.provider,
    isDemoData: report.isDemoData,
    checkedAt: report.checkedAt,
    locationLabel: report.locationLabel,
    providerLocationCode: report.providerLocationCode,
    searchGranularity: report.searchGranularity,
    language: report.language,
    device: report.device,
    query: row.query,
    reported: {
      organicPosition: row.organicPosition,
      organicUrl: row.organicUrl,
      organicDepthChecked: row.organicDepthChecked,
      aiStatus: row.aiStatus,
      partialError: row.partialError,
      organicUnverified: row.organicUnverified,
      unresolvedOrganic: row.unresolvedOrganic,
    },
    trace: row.providerTrace ?? null,
  }));
}

export function stripProviderTraces(report: SearchVisibilityReport): SearchVisibilityReport {
  return {
    ...report,
    rows: report.rows.map((row) => {
      const { providerTrace: _trace, ...rest } = row;
      void _trace;
      return rest;
    }),
  };
}

function traceHeader(trace: NonNullable<VisibilityRow["providerTrace"]>) {
  const { topOrganic, ...rest } = trace;
  void topOrganic;
  return { ...rest, organicResultCount: trace.topOrganic.length };
}

/**
 * Provider request/response details stay in server logs (keyed by report id) and never reach the public API.
 * Each organic hit is its own line so host log limits do not cut the list mid-array.
 */
export function logAndStripProviderTraces(
  report: SearchVisibilityReport,
  meta: { checkId: string; scope: ProviderTraceLogEntry["scope"] },
  log: (line: string) => void = (line) => console.info(line),
): SearchVisibilityReport {
  for (const entry of providerTraceLogEntries(report, meta)) {
    const trace = entry.trace;
    log(
      `${PROVIDER_TRACE_LOG_TAG} ${JSON.stringify({
        kind: "phrase",
        checkId: entry.checkId,
        scope: entry.scope,
        provider: entry.provider,
        isDemoData: entry.isDemoData,
        checkedAt: entry.checkedAt,
        locationLabel: entry.locationLabel,
        providerLocationCode: entry.providerLocationCode,
        searchGranularity: entry.searchGranularity,
        language: entry.language,
        device: entry.device,
        query: entry.query,
        reported: entry.reported,
        trace: trace ? traceHeader(trace) : null,
      })}`,
    );
    if (trace?.topOrganic.length) {
      for (const organic of trace.topOrganic) {
        log(
          `${PROVIDER_TRACE_LOG_TAG} ${JSON.stringify({
            kind: "organic_result",
            checkId: entry.checkId,
            query: entry.query,
            taskId: trace.taskId,
            ...organic,
          })}`,
        );
      }
    }
  }
  return stripProviderTraces(report);
}