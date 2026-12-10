import assert from "node:assert/strict";
import {
  addCalendarDaysYmd,
  enumerateInclusiveYmdRange,
  jerusalemDayEndUtc,
  jerusalemDayStartUtc,
  resolveIsraelDateFilterBounds,
  ymdInTimeZone,
} from "./admin-report-timezone";

const TZ = "Asia/Jerusalem";

assert.equal(enumerateInclusiveYmdRange("2025-12-08", "2025-12-10").length, 3);

const fromIso = resolveIsraelDateFilterBounds("2025-12-09", "2025-12-09").fromIso;
const toIso = resolveIsraelDateFilterBounds("2025-12-09", "2025-12-09").toIso;
assert.ok(fromIso && toIso);
assert.equal(ymdInTimeZone(new Date(fromIso), TZ), "2025-12-09");
assert.equal(ymdInTimeZone(new Date(toIso), TZ), "2025-12-09");
assert.ok(new Date(toIso).getTime() > new Date(fromIso).getTime());

const end = jerusalemDayEndUtc("2025-12-09");
const nextStart = jerusalemDayStartUtc(addCalendarDaysYmd("2025-12-09", 1));
assert.equal(end.getTime() + 1, nextStart.getTime());

console.log("admin-report-timezone.test OK");