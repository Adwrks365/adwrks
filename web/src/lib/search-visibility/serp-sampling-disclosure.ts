import type { BusinessVisibilityLocale } from "@/lib/business-visibility/types";
import type { SearchVisibilityReport, VisibilityRow } from "./types";
import { buildOrganicCustomerContextNote } from "./organic-customer-copy";

/** @deprecated Use buildOrganicCustomerContextNote — kept as alias for run-suite/email field name. */
export function buildOrganicSamplingNote(
  locale: BusinessVisibilityLocale,
  report: SearchVisibilityReport,
): string {
  return buildOrganicCustomerContextNote(locale, report);
}

/** Server-only diagnostic summary (console / support). Never show in UI or email. */
export function logSerpProviderDiagnostics(
  report: SearchVisibilityReport,
  meta: { checkId: string },
  log: (line: string) => void = (line) => console.info(line),
): void {
  if (report.provider !== "dataforseo" || report.isDemoData) return;
  for (const row of report.rows) {
    const trace = row.providerTrace;
    if (!trace) continue;
    let fromWeb = 0;
    for (const o of trace.topOrganic) {
      if (o.fromWeb) fromWeb += 1;
    }
    let gl: string | null = null;
    if (trace.checkUrl) {
      try {
        gl = new URL(trace.checkUrl).searchParams.get("gl");
      } catch {
        gl = null;
      }
    }
    log(
      `[visibility-serp-diagnostic] ${JSON.stringify({
        checkId: meta.checkId,
        query: row.query,
        taskId: trace.taskId,
        locationCode: trace.locationCode,
        languageCode: trace.languageCode,
        device: trace.device,
        checkUrl: trace.checkUrl,
        glParam: gl,
        resolvePoisonedResults: trace.resolvePoisonedResults,
        organicFromWeb: fromWeb,
        organicTotal: trace.topOrganic.length,
        poisonedCorrectedCount: trace.poisonedCorrectedCount,
      })}`,
    );
  }
}

export function summarizeFromWebForLogs(rows: readonly VisibilityRow[]): {
  totalOrganic: number;
  fromWeb: number;
  resolvePoisoned: boolean;
} {
  let totalOrganic = 0;
  let fromWeb = 0;
  let resolvePoisoned = false;
  for (const row of rows) {
    const trace = row.providerTrace;
    if (!trace) continue;
    if (trace.resolvePoisonedResults) resolvePoisoned = true;
    for (const o of trace.topOrganic) {
      totalOrganic += 1;
      if (o.fromWeb) fromWeb += 1;
    }
  }
  return { totalOrganic, fromWeb, resolvePoisoned };
}