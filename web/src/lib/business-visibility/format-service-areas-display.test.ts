import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatServiceAreasForDisplay } from "./format-service-areas-display";

describe("formatServiceAreasForDisplay", () => {
  it("prefers metro region over city+region duplicate", () => {
    assert.equal(
      formatServiceAreasForDisplay(["ירושלים"], ["ירושלים והסביבה"]),
      "ירושלים והסביבה",
    );
  });

  it("joins distinct cities", () => {
    assert.equal(formatServiceAreasForDisplay(["חיפה", "קריית מוצקין"], []), "חיפה, קריית מוצקין");
  });
});