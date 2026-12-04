import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildOrganicSamplingNote } from "./serp-sampling-disclosure";
import type { SearchVisibilityReport } from "./types";

function baseReport(rows: SearchVisibilityReport["rows"]): SearchVisibilityReport {
  return {
    ok: true,
    partial: false,
    provider: "dataforseo",
    isDemoData: false,
    checkedAt: "2026-12-04T10:10:00.000Z",
    country: "IL",
    locationLabel: "רמת גן, ישראל",
    providerLocationCode: 1007897,
    searchGranularity: "city",
    language: "he",
    languageLabel: "עברית",
    device: "mobile",
    rows,
    insight: { headline: "", detail: "", recommendedStep: "" },
    leadAppendix: "",
  };
}

describe("buildOrganicSamplingNote", () => {
  it("mentions gl=IE and from_web when traces show poisoned correction", () => {
    const rows = [
      {
        query: "עיסוי ראש עם מים",
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified" as const,
        organicDepthChecked: 20,
        providerTrace: {
          taskId: "12041009-3350-0139-0000-4662ba3d9a3c",
          keyword: "עיסוי ראש עם מים",
          locationCode: 1007897,
          languageCode: "he",
          device: "mobile" as const,
          checkUrl: "https://www.google.com/search?q=test&gl=IE&uule=...",
          topOrganic: Array.from({ length: 20 }, (_, i) => ({
            rankGroup: i + 1,
            domain: "example.test",
            url: `https://example.test/${i}`,
            fromWeb: true,
          })),
          resolveGotoUrls: true,
          resolvePoisonedResults: true,
          poisonedCorrectedCount: 20,
        },
      },
    ];
    const note = buildOrganicSamplingNote("he", baseReport(rows));
    assert.ok(note);
    assert.match(note!, /gl=IE/);
    assert.match(note!, /from_web/);
    assert.match(note!, /1007897/);
  });

  it("returns null for demo data", () => {
    const note = buildOrganicSamplingNote("he", { ...baseReport([]), isDemoData: true });
    assert.equal(note, null);
  });
});