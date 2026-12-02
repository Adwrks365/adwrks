import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { firstPlainSentences, stripMarkdownForDisplay } from "./strip-markdown";

describe("stripMarkdownForDisplay", () => {
  it("strips headings, bold, quotes, and code", () => {
    const raw = "### כותרת\n>**טקסט** עם `קוד`";
    const out = stripMarkdownForDisplay(raw);
    assert.match(out, /כותרת/);
    assert.doesNotMatch(out, /###/);
    assert.doesNotMatch(out, /\*\*/);
    assert.doesNotMatch(out, /^>/m);
    assert.doesNotMatch(out, /`/);
  });

  it("firstPlainSentences limits length", () => {
    const out = firstPlainSentences("משפט אחד. משפט שני. משפט שלישי.", 2);
    assert.equal(out, "משפט אחד. משפט שני.");
  });

  it("drops truncated list tail from teaser", () => {
    const out = firstPlainSentences(
      "חברות הובלות מקומיות בירושלים מציעות הובלות דירה. שירותים טובים כוללים בדרך כלל: 1.",
      2,
    );
    assert.equal(out, "חברות הובלות מקומיות בירושלים מציעות הובלות דירה.");
  });

  it("strips guillemets and urls from teaser", () => {
    const out = firstPlainSentences("«שלום» לכולם. ראו https://example.co.il/foo.", 2);
    assert.equal(out, "שלום לכולם.");
  });
});