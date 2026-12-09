/** Agency admin reporting — calendar days in Israel (Asia/Jerusalem). */

export const ADMIN_REPORT_TIME_ZONE = "Asia/Jerusalem";

export function ymdInTimeZone(instant: Date, timeZone = ADMIN_REPORT_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
}

export function addCalendarDaysYmd(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return utc.toISOString().slice(0, 10);
}

/** UTC instant of 00:00:00.000 on `ymd` in Jerusalem. */
export function jerusalemDayStartUtc(ymd: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  let lo = Date.UTC(y, m - 1, d - 2, 0, 0, 0);
  let hi = Date.UTC(y, m - 1, d + 2, 23, 59, 59);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const midYmd = ymdInTimeZone(new Date(mid));
    if (midYmd < ymd) lo = mid + 1;
    else hi = mid;
  }
  return new Date(lo);
}

/** UTC instant of last ms on `ymd` in Jerusalem. */
export function jerusalemDayEndUtc(ymd: string): Date {
  const next = addCalendarDaysYmd(ymd, 1);
  return new Date(jerusalemDayStartUtc(next).getTime() - 1);
}

export function enumerateInclusiveYmdRange(fromYmd: string, toYmd: string): string[] {
  if (fromYmd > toYmd) return [];
  const out: string[] = [];
  let cursor = fromYmd;
  for (let guard = 0; guard < 4000; guard++) {
    out.push(cursor);
    if (cursor === toYmd) break;
    cursor = addCalendarDaysYmd(cursor, 1);
  }
  return out;
}

export type IsraelDateFilterBounds = {
  fromYmd?: string;
  toYmd?: string;
  fromIso?: string;
  toIso?: string;
};

export function resolveIsraelDateFilterBounds(from?: string, to?: string): IsraelDateFilterBounds {
  const fromYmd = from?.trim() || undefined;
  const toYmd = to?.trim() || undefined;
  if (!fromYmd && !toYmd) return {};
  return {
    fromYmd,
    toYmd,
    fromIso: fromYmd ? jerusalemDayStartUtc(fromYmd).toISOString() : undefined,
    toIso: toYmd ? jerusalemDayEndUtc(toYmd).toISOString() : undefined,
  };
}

export function formatIsraelYmdRangeLabel(fromYmd: string, toYmd: string): string {
  const fmt = new Intl.DateTimeFormat("he-IL", {
    timeZone: ADMIN_REPORT_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const fromLabel = fmt.format(jerusalemDayStartUtc(fromYmd));
  const toLabel = fmt.format(jerusalemDayStartUtc(toYmd));
  return `${fromLabel} – ${toLabel} (שעון ישראל)`;
}