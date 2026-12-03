import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mockExpressGotoSerp } from "./mock-express-hovalot";
import { formatOrganicRowDisplay, organicRowState } from "./organic-row-label";
import { organicHeadline, buildVisibilityRecommendations } from "@/lib/business-visibility/report-summary";
import { scoreGoogleOrganic } from "@/lib/business-visibility/visibility-summary-scores";

const QUERIES = ["הובלות קטנות בירושלים", "חברות הובלות מומלצות בירושלים", "הובלת דירה בירושלים"];
const { rows } = mockExpressGotoSerp({ queries: QUERIES, domain: "express-hovalot.co.il", homeUrl: "https://express-hovalot.co.il/" });

describe("redirect-link report (unverified, not 'not found')", () => {
  it("classifies each phrase from the raw SERP", () => {
    assert.deepEqual(rows.map(organicRowState), ["found", "unverified", "not_found"]);
    assert.equal(rows[0]!.organicPosition, 4);
    assert.equal(rows[1]!.unresolvedOrganic, 2);
    assert.equal(rows[2]!.aiStatus, "unverified");
  });

  it("labels the unresolved phrase as unverifiable", () => {
    const he = formatOrganicRowDisplay(rows[1]!, "he");
    assert.match(he.text, /לא ניתן היה לאמת/);
    assert.equal(he.unusable, true);
    assert.match(formatOrganicRowDisplay(rows[1]!, "en").text, /Could not be verified/);
  });

  it("keeps unverified phrases out of the found / not-found counts and the headline", () => {
    const score = scoreGoogleOrganic(rows, "he");
    assert.equal(score.total, 2);
    assert.equal(score.found, 1);
    const headline = organicHeadline({ locale: "he", rows });
    assert.match(headline, /נמצא ב־1 מתוך 2/);
    assert.match(headline, /לא ניתן היה לאמת/);
  });

  it("never says 'not found' when every phrase is unverifiable", () => {
    const only = [rows[1]!];
    const headline = organicHeadline({ locale: "en", rows: only });
    assert.doesNotMatch(headline, /not found/);
    assert.match(headline, /could not be verified/);
    const recs = buildVisibilityRecommendations({
      locale: "en",
      homeUrl: "https://express-hovalot.co.il/",
      services: [],
      area: null,
      googleRows: only,
      discoveryRows: [],
      rich: [],
    });
    assert.ok(recs.every((r) => !/not found|was not in/i.test(`${r.title} ${r.saw}`)));
  });
});
