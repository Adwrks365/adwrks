import assert from "node:assert/strict";
import test from "node:test";
import { parseDataForSeoBacklinksSummary } from "./domain-authority-parse";

test("parseDataForSeoBacklinksSummary reads tasks[0].result[0]", () => {
  const report = parseDataForSeoBacklinksSummary(
    {
      status_code: 20000,
      tasks: [
        {
          status_code: 20000,
          result: [
            {
              rank: 42,
              backlinks: 1200,
              referring_domains: 88,
              dofollow: 900,
              nofollow: 300,
              backlinks_spam_score: 12,
            },
          ],
        },
      ],
    },
    "he",
  );
  assert.equal(report.available, true);
  assert.equal(report.rank, 42);
  assert.equal(report.backlinks, 1200);
  assert.equal(report.referringDomains, 88);
  assert.equal(report.spamScore, 12);
  assert.deepEqual(report.sampleLinks, []);
});

test("parseDataForSeoBacklinksSummary rejects API status", () => {
  const report = parseDataForSeoBacklinksSummary({ status_code: 40000, tasks: [] }, "en");
  assert.equal(report.available, false);
});

test("parseDataForSeoBacklinksSummary rejects failed task", () => {
  const report = parseDataForSeoBacklinksSummary(
    {
      status_code: 20000,
      tasks: [{ status_code: 40401, status_message: "not found", result: [] }],
    },
    "en",
  );
  assert.equal(report.available, false);
  assert.match(report.note, /40401/);
});

test("parseDataForSeoBacklinksSummary ignores legacy items shape", () => {
  const report = parseDataForSeoBacklinksSummary(
    {
      status_code: 20000,
      tasks: [{ status_code: 20000, result: [] }],
    },
    "he",
  );
  assert.equal(report.available, false);
});