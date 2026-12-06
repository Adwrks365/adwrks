import type { RawBacklinksResponse } from "./domain-authority-parse";

const DATAFORSEO_TASK_OK = 20000;

export type BacklinksSummaryParseFailure =
  | "none"
  | "api_status"
  | "no_task"
  | "task_error"
  | "no_result_row"
  | "no_numeric_metrics"
  | "provider_empty_index";

export type BacklinksSummaryParseDiagnostic = {
  resultCount: number | null;
  rowKeys: string[];
  fieldTypes: Record<string, string>;
  parseFailure: BacklinksSummaryParseFailure;
  taskStatusCode: number | null;
  taskStatusMessage: string | null;
};

export function readBacklinksMetric(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Server-only diagnostics for backlinks/summary/live responses. */
export function diagnoseBacklinksSummaryParse(json: RawBacklinksResponse): BacklinksSummaryParseDiagnostic {
  const emptyDiag = (
    parseFailure: BacklinksSummaryParseFailure,
    task?: { status_code?: number; status_message?: string; result_count?: number },
  ): BacklinksSummaryParseDiagnostic => ({
    resultCount: task?.result_count ?? null,
    rowKeys: [],
    fieldTypes: {},
    parseFailure,
    taskStatusCode: task?.status_code ?? null,
    taskStatusMessage: task?.status_message ?? null,
  });

  const apiStatus = json.status_code;
  if (apiStatus != null && apiStatus !== DATAFORSEO_TASK_OK) {
    return emptyDiag("api_status");
  }

  const task = json.tasks?.[0];
  if (!task) return emptyDiag("no_task");

  if (task.status_code != null && task.status_code !== DATAFORSEO_TASK_OK) {
    return emptyDiag("task_error", task);
  }

  const row = task.result?.[0] as Record<string, unknown> | undefined;
  if (!row || typeof row !== "object") {
    return emptyDiag("no_result_row", task);
  }

  const rowKeys = Object.keys(row).sort();
  const fieldTypes: Record<string, string> = {};
  for (const key of rowKeys) {
    const v = row[key];
    fieldTypes[key] = v === null ? "null" : Array.isArray(v) ? "array" : typeof v;
  }

  const rank = readBacklinksMetric(row.rank);
  const backlinks = readBacklinksMetric(row.backlinks);
  const referringDomains =
    readBacklinksMetric(row.referring_domains) ?? readBacklinksMetric(row.referring_main_domains);

  const hasMetrics = rank != null || backlinks != null || referringDomains != null;
  if (!hasMetrics) {
    const onlyMeta =
      rowKeys.length > 0 &&
      rowKeys.every((k) => k === "target" || k === "first_seen" || k === "lost_date" || k === "info");
    return {
      resultCount: task.result_count ?? task.result?.length ?? null,
      rowKeys,
      fieldTypes,
      parseFailure: onlyMeta || rowKeys.length <= 2 ? "provider_empty_index" : "no_numeric_metrics",
      taskStatusCode: task.status_code ?? null,
      taskStatusMessage: task.status_message ?? null,
    };
  }

  return {
    resultCount: task.result_count ?? task.result?.length ?? null,
    rowKeys,
    fieldTypes,
    parseFailure: "none",
    taskStatusCode: task.status_code ?? null,
    taskStatusMessage: task.status_message ?? null,
  };
}