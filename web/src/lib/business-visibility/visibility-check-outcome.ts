import type { BusinessVisibilityReport } from "./types";

/** True when the visitor received a materially useful visibility report (not only transport/API failure). */
export function visibilityCheckSucceeded(report: BusinessVisibilityReport): boolean {
  if (!report.ok || !report.checkId) return false;

  const googleRows = report.googleSearch?.rows ?? [];
  const googleUsable =
    googleRows.length > 0 &&
    googleRows.some(
      (row) =>
        !row.partialError ||
        row.organicPosition != null ||
        row.aiStatus === "shown_site_cited" ||
        row.aiStatus === "shown_site_not_cited" ||
        row.aiStatus === "not_shown",
    );

  const aiUsable = report.aiQueries.some((q) => q.verdict !== "provider_error");

  if (report.isDemoData) return googleUsable || aiUsable;

  return googleUsable || aiUsable;
}