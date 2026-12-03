import assert from "node:assert/strict";
import test from "node:test";
import { logAndStripProviderTraces, PROVIDER_TRACE_LOG_TAG } from "./provider-trace-log";
import type { SearchVisibilityReport } from "./types";

const report: SearchVisibilityReport = {
  ok: true,
  partial: false,
  provider: "dataforseo",
  isDemoData: false,
  checkedAt: "2026-12-02T14:35:00.000Z",
  country: "IL",
  locationLabel: "ירושלים, ישראל",
  providerLocationCode: 1007978,
  searchGranularity: "city",
  language: "he",
  languageLabel: "עברית",
  device: "mobile",
  rows: [
    {
      query: "שירותי הובלה בירושלים",
      organicPosition: null,
      organicUrl: null,
      organicPageLabel: null,
      organicPageNumber: null,
      aiStatus: "shown_site_not_cited",
      organicDepthChecked: 19,
      providerTrace: {
        taskId: "12021635-1234",
        keyword: "שירותי הובלה בירושלים",
        locationCode: 1007978,
        languageCode: "he",
        device: "mobile",
        checkUrl: "https://www.google.co.il/search?q=x",
        resolveGotoUrls: true,
        taskStatusCode: 20000,
        taskStatusMessage: "Ok.",
        topOrganic: [
          { rankGroup: 1, domain: "other.co.il", url: "https://other.co.il/" },
          { rankGroup: 2, domain: "another.co.il", url: "https://another.co.il/" },
        ],
      },
    },
  ],
  insight: { headline: "", detail: "", recommendedStep: "" },
  leadAppendix: "",
};

test("trace goes to the server log keyed by report id and is removed from the response", () => {
  const lines: string[] = [];
  const out = logAndStripProviderTraces(report, { checkId: "check-1", scope: "business-visibility" }, (l) => lines.push(l));

  assert.equal(out.rows.length, 1);
  assert.ok(!("providerTrace" in out.rows[0]!));
  assert.ok(!JSON.stringify(out).includes("12021635-1234"));
  assert.ok("providerTrace" in report.rows[0]!, "input report is not mutated");

  assert.equal(lines.length, 3);
  assert.ok(lines[0]!.startsWith(`${PROVIDER_TRACE_LOG_TAG} `));
  const phrase = JSON.parse(lines[0]!.slice(PROVIDER_TRACE_LOG_TAG.length + 1));
  assert.equal(phrase.kind, "phrase");
  assert.equal(phrase.checkId, "check-1");
  assert.equal(phrase.trace.taskId, "12021635-1234");
  assert.equal(phrase.trace.organicResultCount, 2);
  assert.ok(!("topOrganic" in phrase.trace));

  const organic1 = JSON.parse(lines[1]!.slice(PROVIDER_TRACE_LOG_TAG.length + 1));
  assert.equal(organic1.kind, "organic_result");
  assert.equal(organic1.rankGroup, 1);
  const organic2 = JSON.parse(lines[2]!.slice(PROVIDER_TRACE_LOG_TAG.length + 1));
  assert.equal(organic2.rankGroup, 2);
});