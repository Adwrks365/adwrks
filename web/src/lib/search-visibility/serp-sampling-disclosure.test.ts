import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildOrganicCustomerContextNote,
  containsForbiddenCustomerDiagnostic,
  organicRankingDisclaimer,
} from "./organic-customer-copy";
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

describe("organic customer context note", () => {
  it("includes location, depth, and disclaimer without technical terms", () => {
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
          checkUrl: "https://www.google.com/search?q=test&gl=IE",
          topOrganic: [],
          resolveGotoUrls: true,
          resolvePoisonedResults: true,
        },
      },
    ];
    const noteHe = buildOrganicSamplingNote("he", baseReport(rows));
    const noteEn = buildOrganicCustomerContextNote("en", {
      ...baseReport(rows),
      locationLabel: "Ramat Gan, Israel",
      languageLabel: "Hebrew",
    });
    assert.match(noteHe, /20/);
    assert.match(noteHe, /רמת גן/);
    assert.match(noteHe, new RegExp(organicRankingDisclaimer("he").slice(0, 20)));
    assert.equal(containsForbiddenCustomerDiagnostic(noteHe), null);
    assert.equal(containsForbiddenCustomerDiagnostic(noteEn), null);
  });
});