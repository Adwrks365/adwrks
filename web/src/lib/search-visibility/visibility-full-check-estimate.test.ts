import assert from "node:assert/strict";
import { test } from "node:test";
import { estimateScrapingdogFullCheckCredits } from "./visibility-full-check-estimate";

test("full check estimate covers phrases, pages, AI follow-up, and profiles", () => {
  const estimate = estimateScrapingdogFullCheckCredits({ googlePhraseCount: 3, includePublicProfiles: true });
  assert.ok(estimate >= 120);
});