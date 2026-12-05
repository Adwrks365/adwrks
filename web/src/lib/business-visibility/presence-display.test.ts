import assert from "node:assert/strict";
import test from "node:test";
import { presenceProfileBadgeTone, presenceSourceLabel } from "./presence-display";
import type { PublicProfileFinding } from "./types";

test("site-linked profiles use positive tone and dedicated label", () => {
  const row: PublicProfileFinding = {
    platform: "Facebook",
    url: "https://www.facebook.com/example",
    status: "site_linked",
    evidence: "",
    presenceKind: "business_profile",
    linkedFromSite: true,
  };
  assert.equal(presenceProfileBadgeTone(row), "positive");
  assert.match(presenceSourceLabel(row, "he"), /קישור לפרופיל שנמצא באתר/);
});