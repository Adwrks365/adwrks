import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aiAnswerRichBlocks } from "./strip-markdown";
import { collectMentionedBusinessNames, segmentBusinessNames } from "./highlight-business-names";

describe("segmentBusinessNames", () => {
  const subjectKey = "מובילי הצפון";
  const names = ["מובילי הצפון", "ניסים זרגרי", "חברת אלפא הובלות"];

  it("bolds competitors and subject inside a paragraph", () => {
    const segs = segmentBusinessNames(
      "מומלצת ניסים זרגרי ליד מובילי הצפון לדירות.",
      names,
      subjectKey,
    );
    assert.ok(segs.some((s) => s.type === "name" && s.text === "ניסים זרגרי" && !s.subject));
    assert.ok(segs.some((s) => s.type === "name" && s.text === "מובילי הצפון" && s.subject));
  });
});

describe("collectMentionedBusinessNames", () => {
  it("pulls names from list items and prose markdown", () => {
    const raw =
      "להלן חברות שמוזכרות לעיתים:\n" +
      "1. **ניסים זרגרי** — דירות בירושלים.\n" +
      "בפסקה נוספת מופיע גם **חברת אלפא הובלות**.";
    const blocks = aiAnswerRichBlocks(raw);
    const names = collectMentionedBusinessNames(blocks, "מובילי הצפון", raw);
    assert.ok(names.includes("ניסים זרגרי"));
    assert.ok(names.includes("חברת אלפא הובלות"));
    assert.ok(names.includes("מובילי הצפון"));
  });

  it("finds names in a plain paragraph block", () => {
    const blocks = aiAnswerRichBlocks("ניסים זרגרי — שירות דירות בירושלים.");
    const names = collectMentionedBusinessNames(blocks, null);
    assert.ok(names.includes("ניסים זרגרי"));
  });
});