import assert from "node:assert/strict";
import test from "node:test";
import { calculateRoi } from "./get-roi-calculator-data";

test("calculateRoi returns null for non-positive inputs", () => {
  assert.equal(calculateRoi({ adSpend: 0, cpl: 10, conversionRate: 5, orderValue: 100 }), null);
});

test("calculateRoi computes leads, profit, ROI and ROAS", () => {
  const r = calculateRoi({ adSpend: 1000, cpl: 50, conversionRate: 10, orderValue: 800 });
  assert.ok(r);
  assert.equal(r.leads, 20);
  assert.equal(r.customers, 2);
  assert.equal(r.revenue, 1600);
  assert.equal(r.profit, 600);
  assert.equal(r.roiPercent, 60);
  assert.equal(r.roasPercent, 160);
});