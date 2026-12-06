import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildOrganicCustomerContextNote,
  organicResultsCheckedForRow,
  organicResultsCheckedPerPhrase,
} from "./organic-customer-copy";
import { buildReportEmail } from "@/lib/business-visibility/report-email-template";
import { formatOrganicRowDisplay } from "./organic-row-label";
import type { SearchVisibilityReport, VisibilityRow } from "./types";
import type { ReportEmailSnapshot } from "@/lib/business-visibility/report-email-snapshot";

function baseReport(rows: VisibilityRow[]): SearchVisibilityReport {
  return {
    ok: true,
    partial: false,
    provider: "dataforseo",
    isDemoData: false,
    checkedAt: "2026-12-04T10:10:00.000Z",
    country: "IL",
    locationLabel: "ירושלים, ישראל",
    providerLocationCode: 1008004,
    searchGranularity: "city",
    language: "he",
    languageLabel: "עברית",
    device: "mobile",
    rows,
    insight: { headline: "", detail: "", recommendedStep: "" },
    leadAppendix: "",
  };
}

function row(partial: Partial<VisibilityRow> & Pick<VisibilityRow, "query">): VisibilityRow {
  return {
    organicPosition: null,
    organicUrl: null,
    organicPageLabel: null,
    organicPageNumber: null,
    aiStatus: "not_shown",
    organicDepthChecked: 0,
    ...partial,
  };
}

describe("organic depth per phrase", () => {
  it("uses each row's depth — not a uniform default", () => {
    const rows = [
      row({ query: "a", organicDepthChecked: 20 }),
      row({ query: "b", organicDepthChecked: 15 }),
      row({ query: "c", organicDepthChecked: 19 }),
    ];
    assert.equal(organicResultsCheckedForRow(rows[0]!), 20);
    assert.equal(organicResultsCheckedForRow(rows[1]!), 15);
    assert.equal(organicResultsCheckedPerPhrase(baseReport(rows)), null);

    const heA = formatOrganicRowDisplay(rows[0]!, "he").text;
    const heB = formatOrganicRowDisplay(rows[1]!, "he").text;
    assert.match(heA, /20/);
    assert.match(heB, /15/);
    assert.doesNotMatch(heB, /20/);

    const noteHe = buildOrganicCustomerContextNote("he", baseReport(rows));
    assert.match(noteHe, /15.*20|20.*15|15–20|20–15/);
    const noteEn = buildOrganicCustomerContextNote("en", {
      ...baseReport(rows),
      locationLabel: "Jerusalem",
      languageLabel: "Hebrew",
    });
    assert.match(noteEn, /varied by phrase/);
    assert.match(noteEn, /15/);
    assert.match(noteEn, /20/);
  });

  it("uniform depth — single count in context note", () => {
    const rows = [row({ query: "q", organicDepthChecked: 20 })];
    assert.equal(organicResultsCheckedPerPhrase(baseReport(rows)), 20);
    assert.match(buildOrganicCustomerContextNote("he", baseReport(rows)), /20/);
    assert.match(buildOrganicCustomerContextNote("en", { ...baseReport(rows), locationLabel: "X", languageLabel: "Hebrew" }), /20 organic/);
  });

  it("missing depth — no invented 20 in note or row", () => {
    const rows = [
      row({ query: "q", organicDepthChecked: 0, partialError: "http_500" }),
      row({ query: "q2", organicDepthChecked: 0 }),
    ];
    assert.equal(organicResultsCheckedForRow(rows[1]!), null);
    const partial = formatOrganicRowDisplay(rows[0]!, "he").text;
    const missing = formatOrganicRowDisplay(rows[1]!, "en").text;
    assert.match(partial, /No search results|לא התקבלו/);
    assert.doesNotMatch(missing, /20/);
    assert.match(missing, /No organic results in this sample/);

    const note = buildOrganicCustomerContextNote("he", baseReport(rows));
    assert.doesNotMatch(note, /\b20\b/);
  });

  it("email rows mirror per-phrase depths", () => {
    const rows = [
      row({ query: "found", organicPosition: 3, organicUrl: "https://x.co/", organicDepthChecked: 20 }),
      row({ query: "gap", organicDepthChecked: 12 }),
    ];
    const report = baseReport(rows);
    const snap: ReportEmailSnapshot = {
      v: 1,
      checkId: "11111111-2222-3333-4444-555555555555",
      locale: "he",
      checkedAt: report.checkedAt,
      businessName: "Demo",
      domain: "x.co",
      homeUrl: "https://x.co/",
      locationLabel: report.locationLabel,
      services: [],
      summary: "סיכום",
      isDemoData: false,
      partial: false,
      organic: rows.map((r) => ({
        query: r.query,
        tone: "opportunity" as const,
        text: formatOrganicRowDisplay(r, "he").text,
        url: r.organicUrl,
      })),
      organicSamplingNote: buildOrganicCustomerContextNote("he", report),
      aiOverviewSummary: "",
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
      recommendations: [],
    };
    const { html, text } = buildReportEmail(snap, "user", { email: "t@t.com", name: null });
    assert.match(snap.organic[1]!.text, /12/);
    assert.doesNotMatch(snap.organic[1]!.text, /20/);
    assert.match(text, /12/);
    assert.doesNotMatch(html + text, /לא נמצא ב־20.*gap/);
  });
});