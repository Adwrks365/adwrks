import type { SearchVisibilityLocale, VisibilityInsight, VisibilityRow } from "./types";
import { buildVisibilityInsight } from "./visibility-insight";
import { organicRowState } from "./organic-row-label";
import type { SiteKind } from "../site-check/site-kind";

/** Insight only when at least one organic row is usable (provider answered and every result destination was identifiable). */
export function googleVisibilityInsight(input: {
  locale: SearchVisibilityLocale;
  siteKind: SiteKind;
  rows: VisibilityRow[];
  homeUrl: string;
  partialScan: boolean;
}): VisibilityInsight | null {
  const usable = input.rows.filter((r) => {
    const s = organicRowState(r);
    return s === "found" || s === "not_found";
  });
  if (usable.length === 0) return null;
  return buildVisibilityInsight({ ...input, rows: usable });
}