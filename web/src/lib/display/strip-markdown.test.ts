import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aiAnswerBlocks,
  aiAnswerTeaser,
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

  it("live answer: bold, links, underscores and broken items become clean blocks", () => {
    const raw =
      "**הנה כמה חברות מומלצות להובלות בירושלים:**\n\n" +
      "1. **[ניסים זרגרי](https://www.google.com/maps/place/%D7%A0)** — הובלות דירה ומשרדים בירושלים.\n" +
      "2. _הובלות המלך_ ([google.com](https://maps.google.com/?cid=1)) — מתמחים בהובלת דירה.\n" +
      "3. **\n\n" +
      "לפני שבוחרים, כדאי להשוות מחיר וזמינות. מומלצות: 4.";
    const blocks = aiAnswerBlocks(raw);
    const flat = blocks.map((b) => (b.type === "p" ? b.text : b.items.join("\n"))).join("\n");
    for (const bad of ["**", "](", "[", "]", "_", "%D7", "http", "()", "google.com"]) {
      assert.ok(!flat.includes(bad), `${bad} in ${flat}`);
    }
    const list = blocks.find((b) => b.type === "ol");
    assert.ok(list && list.type === "ol");
    assert.equal(list.items.length, 2);
    assert.match(list.items[0]!, /^ניסים זרגרי — הובלות דירה/);
    assert.equal(blocks.at(-1)!.type, "p");
    assert.equal(aiAnswerTeaser(raw), "לפני שבוחרים, כדאי להשוות מחיר וזמינות.");
  });

  it("inline numbered list is split into items", () => {
    const blocks = aiAnswerBlocks("כמה אפשרויות: 1. חברה א בירושלים. 2. חברה ב במרכז העיר.");
    assert.deepEqual(blocks, [
      { type: "p", text: "כמה אפשרויות:" },
      { type: "ol", items: ["חברה א בירושלים.", "חברה ב במרכז העיר."] },
    ]);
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