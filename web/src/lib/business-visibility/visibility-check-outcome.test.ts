import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { BusinessVisibilityReport } from "./types";
import { visibilityCheckSucceeded } from "./visibility-check-outcome";

function minimalReport(patch: Partial<BusinessVisibilityReport>): BusinessVisibilityReport {
  return {
    ok: true,
    checkId: "test-id",
    partial: false,
    isDemoData: false,
    profile: {} as BusinessVisibilityReport["profile"],
    aiDiscovery: { answersReceived: 0, mentionCount: 0, siteCitedCount: 0, headline: "", detail: "" },
    aiBrand: { checked: false, recognized: null, accurateDescription: null, headline: "", detail: "" },
    aiQueries: [],
    googleSearch: {
      ok: true,
      partial: false,
      provider: "dataforseo",
      isDemoData: false,
      checkedAt: "",
      country: "IL",
      locationLabel: "",
      providerLocationCode: 2376,
      searchGranularity: "country",
      language: "he",
      languageLabel: "",
      device: "mobile",
      rows: [],
      insight: { headline: "", detail: "", recommendedStep: "" },
      leadAppendix: "",
      providerCostUsd: null,
    },
    googlePhrasesChecked: [],
    visibilityUsage: null,
    profiles: [],
    possibleProfileMatches: [],
    externalWebMentions: [],
    profilePresenceCounts: {
      linkedFromSite: 0,
      verifiedPublicMentions: 0,
      possibleMatches: 0,
      externalWebMentions: 0,
    },
    profilesCoverageNote: "",
    publicProfileSearchCompleted: false,
    publicProfileSearchPartial: false,
    domainAuthority: null,
    nameConfusionNote: null,
    richResults: [],
    opportunities: [],
    primaryInsight: { headline: "", detail: "" },
    recommendations: [],
    leadAppendix: "",
    leadContextToken: null,
    technicalPagesLine: "",
    emailSnapshot: null,
    emailToken: null,
    ...patch,
  };
}

describe("visibilityCheckSucceeded", () => {
  it("fails when all google rows are provider errors and AI is provider_error", () => {
    const report = minimalReport({
      googleSearch: {
        ok: true,
        partial: true,
        provider: "dataforseo",
        isDemoData: false,
        checkedAt: "",
        country: "IL",
        locationLabel: "",
        providerLocationCode: 2376,
        searchGranularity: "country",
        language: "he",
        languageLabel: "",
        device: "mobile",
        rows: [{ query: "q", organicPosition: null, organicUrl: null, organicPageLabel: null, organicPageNumber: null, aiStatus: "unverified", organicDepthChecked: 0, aiCitationUrl: null, partialError: "provider_error" }],
        insight: { headline: "", detail: "", recommendedStep: "" },
        leadAppendix: "",
        providerCostUsd: null,
      },
      aiQueries: [
        {
          id: "1",
          kind: "discovery_problem",
          query: "q",
          provider: "openai",
          checkedAt: "",
          verdict: "provider_error",
          businessMentioned: null,
          officialSiteCited: null,
          summary: "",
          citations: [],
        },
      ],
    });
    assert.equal(visibilityCheckSucceeded(report), false);
  });

  it("succeeds with usable organic rank", () => {
    const report = minimalReport({
      googleSearch: {
        ok: true,
        partial: false,
        provider: "dataforseo",
        isDemoData: false,
        checkedAt: "",
        country: "IL",
        locationLabel: "",
        providerLocationCode: 2376,
        searchGranularity: "country",
        language: "he",
        languageLabel: "",
        device: "mobile",
        rows: [{ query: "q", organicPosition: 5, organicUrl: "https://example.test/", organicPageLabel: null, organicPageNumber: 1, aiStatus: "not_shown", organicDepthChecked: 10, aiCitationUrl: null }],
        insight: { headline: "", detail: "", recommendedStep: "" },
        leadAppendix: "",
        providerCostUsd: 0.01,
      },
      aiQueries: [],
    });
    assert.equal(visibilityCheckSucceeded(report), true);
  });
});