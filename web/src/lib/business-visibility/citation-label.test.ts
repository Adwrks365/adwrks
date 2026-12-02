import assert from "node:assert/strict";
import test from "node:test";
import { dedupeCitations, formatCitationLabel } from "./citation-label";

test("dedupeCitations removes duplicate urls", () => {
  const url = "https://www.google.com/search?q=test";
  const out = dedupeCitations([
    { title: "a", url },
    { title: "b", url },
  ]);
  assert.equal(out.length, 1);
});

test("formatCitationLabel shows Google search label", () => {
  const label = formatCitationLabel(
    { title: "www.google.com", url: "https://www.google.com/search?q=foo" },
    "he",
  );
  assert.equal(label, "חיפוש בגוגל");
});