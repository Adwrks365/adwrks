import assert from "node:assert/strict";
import {
  aggregateTopChartSlices,
  labelLeadChannel,
  labelLeadToolId,
  labelMarketingSource,
} from "./lead-display-labels";

assert.equal(labelLeadToolId("google-ads"), "Google Ads");
assert.equal(labelMarketingSource("meta"), "Meta");
assert.equal(
  labelLeadChannel({ tool_id: "organic-seo", form_id: "contact-main", source_label: "website" }),
  "קידום אורגני (SEO)",
);

const agg = aggregateTopChartSlices(
  { a: 5, b: 4, c: 3, d: 2, e: 2, f: 1, g: 1, h: 1 },
  (k) => k,
  3,
);
assert.equal(agg.length, 4);
assert.equal(agg[3]?.label, "אחרים");

console.log("lead-display-labels.test OK");