import {
  enumerateInclusiveYmdRange,
  type IsraelDateFilterBounds,
  ymdInTimeZone,
} from "./admin-report-timezone";
import { labelLeadToolId } from "./lead-display-labels";

export type LeadTrendRow = { created_at: string; tool_id?: string | null; source_label?: string | null };

export function buildDailyTrend(
  rows: LeadTrendRow[],
  bounds: IsraelDateFilterBounds,
): { date: string; value: number }[] {
  const fromYmd = bounds.fromYmd;
  const toYmd = bounds.toYmd;
  if (!fromYmd || !toYmd) {
    const map = new Map<string, number>();
    for (const row of rows) {
      const day = ymdInTimeZone(new Date(row.created_at));
      map.set(day, (map.get(day) ?? 0) + 1);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ date, value }));
  }

  const days = enumerateInclusiveYmdRange(fromYmd, toYmd);
  const map = new Map(days.map((d) => [d, 0]));
  for (const row of rows) {
    const day = ymdInTimeZone(new Date(row.created_at));
    if (map.has(day)) map.set(day, (map.get(day) ?? 0) + 1);
  }
  return days.map((date) => ({ date, value: map.get(date) ?? 0 }));
}

export function countByToolOrSource(rows: { tool_id?: string | null; source_label?: string | null }[]): Record<string, number> {
  const bySource: Record<string, number> = {};
  for (const row of rows) {
    const src = row.tool_id?.trim() || row.source_label?.trim() || "unknown";
    bySource[src] = (bySource[src] ?? 0) + 1;
  }
  return bySource;
}

export function toolChartLabel(key: string): string {
  if (key === "unknown") return "לא ידוע";
  return labelLeadToolId(key);
}