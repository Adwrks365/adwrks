import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatOrganicRowDisplay } from "./organic-row-label";

describe("formatOrganicRowDisplay", () => {
  it("found at position with link", () => {
    const d = formatOrganicRowDisplay(
      {
        query: "q",
        organicPosition: 4,
        organicUrl: "https://example.com/p",
        organicPageLabel: null,
        organicPageNumber: 1,
        aiStatus: "not_shown",
        organicDepthChecked: 20,
      },
      "he",
    );
    assert.equal(d.text, "נמצא במקום 4");
    assert.equal(d.url, "https://example.com/p");
    assert.equal(d.unusable, false);
  });

  it("not in depth when no position", () => {
    const d = formatOrganicRowDisplay(
      {
        query: "q",
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: 1,
        aiStatus: "not_shown",
        organicDepthChecked: 20,
      },
      "he",
    );
    assert.equal(d.text, "לא נמצא ב־20 תוצאות אורגניות שנבדקו");
  });

  it("no result when partial error", () => {
    const d = formatOrganicRowDisplay(
      {
        query: "q",
        organicPosition: null,
        organicUrl: null,
        organicPageLabel: null,
        organicPageNumber: null,
        aiStatus: "unverified",
        organicDepthChecked: 20,
        partialError: "http_500",
      },
      "he",
    );
    assert.equal(d.text, "לא התקבלו תוצאות חיפוש לביטוי זה");
    assert.equal(d.unusable, true);
  });
});