import assert from "node:assert/strict";
import test from "node:test";
import { pageSpeedKpiForClient } from "./pagespeed-presenter";

test("PageSpeed KPI prefers desktop performance headline when mobile missing", () => {
  const kpi = pageSpeedKpiForClient([
    {
      strategy: "desktop",
      scores: { performance: 98, accessibility: 94, bestPractices: 100, seo: 100 },
    },
    {
      strategy: "mobile",
      scores: { performance: null, accessibility: 94, bestPractices: 100, seo: 100 },
    },
  ]);
  assert.equal(kpi.headline, "98");
  assert.match(kpi.sublineHe, /מחשב: ביצועים 98/);
  assert.match(kpi.sublineHe, /נייד: ביצועים לא זמין/);
  assert.equal(kpi.partial, true);
});

test("PageSpeed KPI does not show dash when only desktop exists", () => {
  const kpi = pageSpeedKpiForClient([
    { strategy: "desktop", scores: { performance: 90 } },
    { strategy: "mobile", scores: {} },
  ]);
  assert.equal(kpi.headline, "90");
});