import type { SearchVisibilityLocale, VisibilityInsight, VisibilityRow } from "./types";
import { buildVisibilityInsight } from "./visibility-insight";
import type { SiteKind } from "../site-check/site-kind";

/** Insight only when at least one organic row is usable (no provider error). */
export function googleVisibilityInsight(input: {
  locale: SearchVisibilityLocale;
  siteKind: SiteKind;
  rows: VisibilityRow[];
  homeUrl: string;
  partialScan: boolean;
}): VisibilityInsight | null {
  const usable = input.rows.filter((r) => !r.partialError);
  if (usable.length === 0) return null;
  return buildVisibilityInsight({ ...input, rows: usable });
}