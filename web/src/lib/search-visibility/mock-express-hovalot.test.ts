import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mockExpressHovalotSerp, mockExpressRegressionSerp } from "./mock-express-hovalot";

describe("mockExpressHovalotSerp", () => {
  it("returns express-hovalot URLs for full scenario", () => {
    const { rows, partial } = mockExpressHovalotSerp({
      queries: ["הובלות בירושלים", "חברות הובלות מומלצות בירושלים", "הובלות קטנות בירושלים"],
    });
    assert.equal(partial, false);
    assert.ok(rows.every((r) => !r.organicUrl || r.organicUrl.includes("express-hovalot.co.il")));
    assert.equal(rows.filter((r) => r.organicPosition != null).length, 3);
  });

  it("marks one row partial when requested", () => {
    const { rows, partial } = mockExpressHovalotSerp({
      queries: ["א", "ב", "ג"],
      partialIndex: 1,
    });
    assert.equal(partial, true);
    assert.equal(rows[1].partialError, "demo_partial");
    assert.equal(rows.filter((r) => r.organicPosition != null).length, 2);
  });
});

describe("mockExpressRegressionSerp", () => {
  it("uses depth 19 and mixed AI overview states", () => {
    const { rows } = mockExpressRegressionSerp({
      queries: ["שירותי הובלה בירושלים", "חברת הובלות בירושלים", "הובלות קטנות"],
    });
    assert.equal(rows[0].organicDepthChecked, 19);
    assert.equal(rows.filter((r) => r.organicPosition == null).length, 3);
    assert.equal(rows[0].aiStatus, "not_shown");
    assert.equal(rows[1].aiStatus, "unverified");
    assert.equal(rows[2].aiStatus, "not_shown");
  });
});