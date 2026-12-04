import assert from "node:assert/strict";
import { test } from "node:test";
import { looksLikeServiceOrSeoHeadline } from "./business-name-headline";

test("service marketing line with city is not a business name", () => {
  assert.equal(looksLikeServiceOrSeoHeadline("עיסוי ראש יפני ברמת גן"), true);
});

test("standalone treatment name is still a valid offering label", () => {
  assert.equal(looksLikeServiceOrSeoHeadline("עיסוי ראש יפני"), false);
});

test("brand-style spa name without city is not treated as SEO service title", () => {
  assert.equal(looksLikeServiceOrSeoHeadline("S.O.V Beauty Spa"), false);
});