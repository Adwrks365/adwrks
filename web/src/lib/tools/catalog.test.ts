import assert from "node:assert/strict";
import test from "node:test";
import { liveToolsForHub, liveToolsNavGroups } from "./catalog";

test("tools catalog lists only live tools in nav", () => {
  const live = liveToolsForHub("he");
  assert.deepEqual(
    live.map((t) => t.id).sort(),
    [
      "ad_budget_calculator",
      "cpl_calculator",
      "lead_readiness",
      "pagespeed",
      "roas_calculator",
      "roi_calculator",
      "tracking_tags",
      "visibility_check",
      "website_cost_calculator",
    ].sort(),
  );
  const navHe = liveToolsNavGroups("he").flatMap((g) => g.items);
  const navEn = liveToolsNavGroups("en").flatMap((g) => g.items);
  assert.equal(navHe.length, 9);
  assert.equal(navEn.length, 9);
  navHe.forEach((item) => assert.match(item.href, /^\//));
  navEn.forEach((item) => assert.match(item.href, /^\/en\//));
});