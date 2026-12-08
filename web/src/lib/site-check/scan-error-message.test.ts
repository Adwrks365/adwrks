import assert from "node:assert/strict";
import test from "node:test";
import { getSiteCheckCopy } from "../pages/site-check/copy";
import { scanErrorMessage } from "./scan-error-message";

test("a blocked target site does not show the status code", () => {
  const he = scanErrorMessage(getSiteCheckCopy("he"), { message: "home_unreadable", fetchReason: "http", httpStatus: 403 });
  assert.match(he, /מוגן מפני סריקות/);
  assert.doesNotMatch(he, /403/);
  const en = scanErrorMessage(getSiteCheckCopy("en"), { message: "home_unreadable", fetchReason: "http", httpStatus: 403 });
  assert.match(en, /protected against scans/i);
  assert.doesNotMatch(en, /403/);
});

test("our outage, quota, timeout and invalid address stay distinct", () => {
  const copy = getSiteCheckCopy("he");
  assert.match(scanErrorMessage(copy, { message: "service_unavailable" }), /לא זמין כרגע/);
  assert.doesNotMatch(scanErrorMessage(copy, { message: "service_unavailable" }), /תחזוקה/);
  assert.match(scanErrorMessage(copy, { message: "daily_limit" }), /מכסה/);
  assert.match(scanErrorMessage(copy, { message: "home_unreadable", fetchReason: "timeout" }), /לא הגיב בזמן/);
  assert.match(scanErrorMessage(copy, { message: "invalid_url" }), /לא תקינה/);
  const limited = scanErrorMessage(copy, { message: "home_unreadable", fetchReason: "http", httpStatus: 429 });
  assert.doesNotMatch(limited, /429/);
});
