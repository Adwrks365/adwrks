import assert from "node:assert/strict";
import test from "node:test";
import { diagnoseBacklinksSummaryParse, readBacklinksMetric } from "./domain-authority-parse-diag";
import { parseDataForSeoBacklinksSummary } from "./domain-authority-parse";

test("readBacklinksMetric coerces numeric strings", () => {
  assert.equal(readBacklinksMetric("42"), 42);
  assert.equal(readBacklinksMetric("0"), 0);
});

test("parse accepts string metrics from live API", () => {
  const report = parseDataForSeoBacklinksSummary(
    {
      status_code: 20000,
      tasks: [
        {
          status_code: 20000,
          result_count: 1,
          result: [{ target: "sov-spa.co.il", rank: "18", backlinks: "120", referring_domains: "45" } as Record<string, unknown>],
        },
      ],
    },
    "he",
  );
  assert.equal(report.available, true);
  assert.equal(report.rank, 18);
  assert.equal(report.backlinks, 120);
  assert.equal(report.referringDomains, 45);
});

test("diagnoseBacklinksSummaryParse marks no_result_row when task succeeds with empty result", () => {
  const diag = diagnoseBacklinksSummaryParse({
    status_code: 20000,
    tasks: [{ status_code: 20000, result_count: 0, result: [] }],
  });
  assert.equal(diag.parseFailure, "no_result_row");
  const report = parseDataForSeoBacklinksSummary(
    { status_code: 20000, tasks: [{ status_code: 20000, result_count: 0, result: [] }] },
    "he",
  );
  assert.equal(report.available, false);
  assert.match(report.note ?? "", /לא התקבלו נתוני סמכות/);
});

test("diagnoseBacklinksSummaryParse marks provider_empty_index", () => {
  const diag = diagnoseBacklinksSummaryParse({
    status_code: 20000,
    tasks: [
      {
        status_code: 20000,
        result_count: 1,
        result: [{ target: "sov-spa.co.il" }],
      },
    ],
  });
  assert.equal(diag.parseFailure, "provider_empty_index");
  assert.ok(diag.rowKeys.includes("target"));
});