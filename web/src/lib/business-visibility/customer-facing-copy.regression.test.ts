import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildOrganicCustomerContextNote } from "@/lib/search-visibility/organic-customer-copy";
import { containsForbiddenCustomerDiagnostic } from "@/lib/search-visibility/organic-customer-copy";
import {
  buildVisibilityRecommendations,
  describeGoogleAiOverviews,
  organicHeadline,
} from "./report-summary";
import { buildReportEmail } from "./report-email-template";
import { formatOrganicRowDisplay, organicRowState } from "@/lib/search-visibility/organic-row-label";
import type { ReportEmailSnapshot } from "./report-email-snapshot";
import type { VisibilityRow } from "@/lib/search-visibility/types";

function assertNoForbidden(text: string) {
  const hit = containsForbiddenCustomerDiagnostic(text);
  assert.equal(hit, null, `forbidden term "${hit}" in: ${text.slice(0, 120)}`);
}

const googleRows: VisibilityRow[] = [
  {
    query: "הובלות קטנות בירושלים",
    organicPosition: 4,
    organicUrl: "https://example.co.il/",
    organicPageLabel: "home",
    organicPageNumber: 1,
    aiStatus: "not_shown",
    organicDepthChecked: 20,
  },
  {
    query: "הובלות דירה בירושלים",
    organicPosition: null,
    organicUrl: null,
    organicPageLabel: null,
    organicPageNumber: null,
    aiStatus: "not_shown",
    organicDepthChecked: 20,
  },
];

describe("customer-facing copy regression", () => {
  it("organic note, headline, rows, recommendations, and email omit diagnostics", () => {
    const report = {
      ok: true as const,
      partial: false,
      provider: "dataforseo" as const,
      isDemoData: false,
      checkedAt: "2026-12-04T10:10:00.000Z",
      country: "IL",
      locationLabel: "ירושלים, ישראל",
      providerLocationCode: 1008004,
      searchGranularity: "city" as const,
      language: "he",
      languageLabel: "עברית",
      device: "mobile" as const,
      rows: googleRows,
      insight: { headline: "", detail: "", recommendedStep: "" },
      leadAppendix: "",
    };
    assertNoForbidden(buildOrganicCustomerContextNote("he", report));
    assertNoForbidden(buildOrganicCustomerContextNote("en", { ...report, locationLabel: "Jerusalem", languageLabel: "Hebrew" }));
    assertNoForbidden(organicHeadline({ locale: "he", rows: googleRows, locationLabel: "ירושלים" }));
    assertNoForbidden(describeGoogleAiOverviews(googleRows, "he"));
    for (const row of googleRows) {
      assertNoForbidden(formatOrganicRowDisplay(row, "he").text);
      assertNoForbidden(formatOrganicRowDisplay(row, "en").text);
    }
    const recs = buildVisibilityRecommendations({
      locale: "he",
      homeUrl: "https://example.co.il/",
      services: ["הובלות"],
      area: "ירושלים",
      googleRows,
      googleMeta: {
        locationLabel: "ירושלים",
        languageLabel: "עברית",
        device: "mobile",
        checkedAt: report.checkedAt,
      },
      discoveryRows: [],
      rich: [],
    });
    for (const r of recs) {
      assertNoForbidden(`${r.title} ${r.saw} ${r.action}`);
    }
    assert.ok(recs[0]!.title.length > 3);
    assert.doesNotMatch(`${recs[0]!.saw} ${recs[0]!.action}`, /לא הוכחה היעדרות כללית|אותו מיקום ומכשיר/);

    const snap: ReportEmailSnapshot = {
      v: 1,
      checkId: "11111111-2222-3333-4444-555555555555",
      locale: "he",
      checkedAt: report.checkedAt,
      businessName: "Demo",
      domain: "example.co.il",
      homeUrl: "https://example.co.il/",
      locationLabel: report.locationLabel,
      services: ["הובלות"],
      summary: organicHeadline({ locale: "he", rows: googleRows, locationLabel: "ירושלים" }),
      isDemoData: false,
      partial: false,
      organic: googleRows.map((row) => ({
        query: row.query,
        tone: organicRowState(row) === "found" ? "positive" : "opportunity",
        text: formatOrganicRowDisplay(row, "he").text,
        url: row.organicUrl,
      })),
      organicSamplingNote: buildOrganicCustomerContextNote("he", report),
      aiOverviewSummary: describeGoogleAiOverviews(googleRows, "he"),
      aiOverviews: [],
      openAi: null,
      profiles: [],
      possibleProfiles: [],
      profileCounts: { linkedFromSite: 0, verifiedPublicMentions: 0, possibleMatches: 0, externalWebMentions: 0 },
      publicProfileSearchCompleted: true,
      publicProfileSearchPartial: false,
      externalWebMentions: [],
      domainAuthority: {
        available: false,
        note: "מדדי סמכות וקישורים אינם כלולים בבדיקה זו.",
        provider: "unavailable",
        rank: null,
        backlinks: null,
        referringDomains: null,
        dofollow: null,
        nofollow: null,
        referringDomainsNofollow: null,
        spamScore: null,
        sampleLinks: [],
      },
      siteHealth: { score: 80, pagesLine: "בדקנו 3 עמודים" },
      recommendations: recs.map((r) => ({
        title: r.title,
        priority: r.priority === "high" ? "עדיפות גבוהה" : "עדיפות בינונית",
        saw: r.saw,
        action: r.action,
        url: r.pageUrl ?? null,
      })),
    };
    const { html, text } = buildReportEmail(snap, "user", { email: "test@example.com", name: null });
    assertNoForbidden(html);
    assertNoForbidden(text);
    assert.match(snap.organic[1]!.text, /20/);
  });
});