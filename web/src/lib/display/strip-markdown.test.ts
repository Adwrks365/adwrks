import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aiAnswerBodyForDisplay,
  firstPlainSentences,
  stripMarkdownForDisplay,
} from "./strip-markdown";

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

  it("detail body drops truncated list opening", () => {
    const out = aiAnswerBodyForDisplay(
      "חברות הובלות מקומיות בירושלים מציעות הובלות דירה.\nשירותים טובים כוללים בדרך כלל: 1.",
    );
    assert.equal(out, "חברות הובלות מקומיות בירושלים מציעות הובלות דירה.");
    assert.doesNotMatch(out, /כוללים בדרך כלל/);
  });

  it("detail body keeps complete list items", () => {
    const out = aiAnswerBodyForDisplay(
      "לפני הזמנה:\n1. בדקו מחיר.\n2. בקשו הצעה.\n3.",
    );
    assert.match(out, /1\. בדקו מחיר/);
    assert.match(out, /2\. בקשו הצעה/);
    assert.doesNotMatch(out, /^\s*3\.\s*$/m);
  });
});