import assert from "node:assert/strict";
import test from "node:test";
import { parseMarketingSource, resolveToolIdFromPagePath } from "./lead-sources";

test("parseMarketingSource unknown without utm", () => {
  assert.equal(parseMarketingSource("https://adwrks.co.il/"), "לא ידוע");
});

test("resolveToolIdFromPagePath tracking tags HE", () => {
  const id = resolveToolIdFromPagePath("/כלי-בדיקה/בדיקת-תגי-מדידה/");
  assert.equal(id, "tracking_tags");
});