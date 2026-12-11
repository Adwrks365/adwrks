import assert from "node:assert/strict";
import test from "node:test";
import {
  deriveTrackingCounts,
  presentationSummaryForModule,
  trackingCountsLineHe,
  trackingKpiHeadline,
} from "./module-presenters";
import type { ProfessionalModuleResult } from "./types";

test("tracking counts from systems not legacy summary text", () => {
  const payload = {
    systems: [
      { id: "ga4", status: "partial" },
      { id: "google_ads", status: "partial" },
      { id: "consent_cmp", status: "detected" },
      { id: "insytix", status: "detected" },
      ...Array.from({ length: 7 }, (_, i) => ({ id: `x${i}`, status: "not_found" })),
    ],
    summaryDetected: 11,
  };
  const c = deriveTrackingCounts(payload);
  assert.equal(c.checked, 11);
  assert.equal(c.detected, 2);
  assert.equal(c.partial, 2);
  assert.equal(c.identified, 4);
  assert.match(trackingCountsLineHe(c), /נבדקו 11/);
  assert.match(trackingCountsLineHe(c), /זוהו במלואן 2/);
  assert.doesNotMatch(trackingCountsLineHe(c), /זוהו 11/);
  assert.equal(trackingKpiHeadline(c), "2 מלא · 2 חלקי");
});

test("presentationSummaryForModule ignores wrong stored tracking summary", () => {
  const m: ProfessionalModuleResult = {
    moduleId: "tracking_tags",
    status: "completed",
    provider: "ADWRKS",
    dataSourceLabel: "live",
    checkedAt: "",
    summary: "זוהו 11 מערכות מדידה",
    limitations: [],
    payload: {
      systems: [
        { status: "detected" },
        { status: "detected" },
        { status: "not_found" },
      ],
    },
  };
  const line = presentationSummaryForModule(m);
  assert.match(line, /נבדקו 3/);
  assert.doesNotMatch(line, /זוהו 11/);
});