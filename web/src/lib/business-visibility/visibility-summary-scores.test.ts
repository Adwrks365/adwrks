import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scoreGoogleAi, scoreGoogleOrganic } from "./visibility-summary-scores";
import type { VisibilityRow } from "@/lib/search-visibility/types";
import { mockExpressRegressionSerp } from "@/lib/search-visibility/mock-express-hovalot";

describe("scoreGoogleAi", () => {
  it("counts only shown overviews in the denominator (express-style trio)", () => {
    const rows: VisibilityRow[] = [
      {
        query: "א",
        organicPosition: 7,
        organicUrl: "https://express-hovalot.co.il/",
        organicPageLabel: "home",
        organicPageNumber: 1,
        aiStatus: "shown_site_cited",
        organicDepthChecked: 20,
        aiCitationUrl: "https://express-hovalot.co.il/",
      },
      {
        query: "ב",
        organicPosition: 11,
        organicUrl: "https://express-hovalot.co.il/x",
        organicPageLabel: null,
        organicPageNumber: 2,
        aiStatus: "shown_site_not_cited",
        organicDepthChecked: 20,
        aiCitationUrl: null,
      },
      {
        query: "ג",
        organicPosition: 4,
        organicUrl: "https://express-hovalot.co.il/y",
        organicPageLabel: null,
        organicPageNumber: 1,
        aiStatus: "not_shown",
        organicDepthChecked: 20,
        aiCitationUrl: null,
      },
    ];
    const score = scoreGoogleAi(rows, "he");
    assert.equal(score.found, 1);
    assert.equal(score.total, 2);
    assert.match(score.label, /1 מתוך 2 סקירות שהוצגו/);
  });

  it("excludes provider failures from AI score", () => {
    const rows: VisibilityRow[] = [
      {
        query: "א",
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified",
        organicDepthChecked: 20,
        aiCitationUrl: null,
        partialError: "demo_partial",
      },
      {
        query: "ב",
        organicPosition: 3,
        organicUrl: "https://example.com/",
        organicPageLabel: null,
        organicPageNumber: 1,
        aiStatus: "shown_site_cited",
        organicDepthChecked: 20,
        aiCitationUrl: "https://example.com/",
      },
    ];
    const score = scoreGoogleAi(rows, "he");
    assert.equal(score.found, 1);
    assert.equal(score.total, 1);
  });

  it("labels zero shown overviews without a useless 0/0 fraction", () => {
    const { rows } = mockExpressRegressionSerp({
      queries: ["שירותי הובלה בירושלים", "חברת הובלות בירושלים", "הובלות"],
    });
    const score = scoreGoogleAi(rows, "he");
    assert.equal(score.found, 0);
    assert.equal(score.total, 0);
    assert.match(score.label, /לא הוצגה סקירת AI/);
  });
});

describe("scoreGoogleOrganic", () => {
  it("excludes empty organic sample (depth 0) from found/not-found denominator", () => {
    const score = scoreGoogleOrganic(
      [
        {
          query: "q",
          organicPosition: null,
          organicUrl: null,
          organicPageLabel: null,
          organicPageNumber: null,
          aiStatus: "not_shown",
          organicDepthChecked: 0,
        },
      ],
      "en",
    );
    assert.equal(score.total, 0);
    assert.equal(score.found, 0);
    assert.match(score.label, /No usable Google results/);
  });
});