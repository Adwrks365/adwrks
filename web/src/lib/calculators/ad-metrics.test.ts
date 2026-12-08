import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateAdBudget,
  calculateAdBudgetScenarios,
  calculateCpl,
  calculateRoas,
} from "./ad-metrics";

test("calculateRoas rejects invalid or zero spend", () => {
  assert.equal(calculateRoas(0, 4000), null);
  assert.equal(calculateRoas(-100, 4000), null);
  assert.equal(calculateRoas(1000, -1), null);
});

test("calculateRoas example 1000 spend and 4000 revenue", () => {
  const r = calculateRoas(1000, 4000, 4);
  assert.ok(r);
  assert.equal(r.multiplier, 4);
  assert.equal(r.percent, 400);
  assert.equal(r.targetRevenue, 4000);
});

test("calculateRoas target revenue without target multiplier", () => {
  const r = calculateRoas(500, 1500);
  assert.ok(r);
  assert.equal(r.multiplier, 3);
  assert.equal(r.targetRevenue, null);
});

test("calculateCpl basic", () => {
  const r = calculateCpl(3000, 30);
  assert.ok(r);
  assert.equal(r.cpl, 100);
  assert.equal(r.customers, null);
});

test("calculateCpl with close rate and revenue", () => {
  const r = calculateCpl(5000, 100, 10, 2000);
  assert.ok(r);
  assert.equal(r.cpl, 50);
  assert.equal(r.customers, 10);
  assert.equal(r.cac, 500);
  assert.equal(r.estimatedRevenue, 20000);
});

test("calculateCpl division guards", () => {
  assert.equal(calculateCpl(1000, 0), null);
  assert.equal(calculateCpl(0, 10), null);
});

test("calculateAdBudget leads mode", () => {
  const r = calculateAdBudget({ mode: "leads", targetLeads: 50, estimatedCpl: 80, closeRatePercent: 20 });
  assert.ok(r);
  assert.equal(r.leadsRequired, 50);
  assert.equal(r.monthlyBudget, 4000);
  assert.equal(r.dailyBudget, 4000 / 30);
  assert.equal(r.customersEstimated, 10);
});

test("calculateAdBudget customers mode", () => {
  const r = calculateAdBudget({
    mode: "customers",
    targetCustomers: 10,
    closeRatePercent: 10,
    estimatedCpl: 50,
  });
  assert.ok(r);
  assert.equal(r.leadsRequired, 100);
  assert.equal(r.monthlyBudget, 5000);
});

test("calculateAdBudgetScenarios", () => {
  const s = calculateAdBudgetScenarios({
    mode: "leads",
    targetLeads: 20,
    cplConservative: 120,
    cplBase: 80,
    cplOptimistic: 50,
    closeRatePercent: 15,
  });
  assert.ok(s);
  assert.equal(s.length, 3);
  assert.equal(s[1].monthlyBudget, 20 * 80);
});