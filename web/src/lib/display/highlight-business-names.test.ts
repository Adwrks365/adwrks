import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aiAnswerRichBlocks } from "./strip-markdown";
import { collectMentionedBusinessNames, segmentBusinessNames } from "./highlight-business-names";

describe("segmentBusinessNames", () => {
  const subjectKey = "אקספרס הובלות";
  const names = ["אקספרס הובלות", "ניסים זרגרי"];

  it("bolds competitor and subject inside a paragraph", () => {
    const segs = segmentBusinessNames(
      "מומלצת ניסים זרגרי ליד אקספרס הובלות לדירות.",
      names,
      subjectKey,
    );
    assert.deepEqual(segs, [
      { type: "text", text: "מומלצת " },
      { type: "name", text: "ניסים זרגרי", subject: false },
      { type: "text", text: " ליד " },
      { type: "name", text: "אקספרס הובלות", subject: true },
      { type: "text", text: " לדירות." },
    ]);
  });
});

describe("collectMentionedBusinessNames", () => {
  it("pulls list names from rich blocks", () => {
    const blocks = aiAnswerRichBlocks("1. **נועם הובלות** — דירות בירושלים.");
    const names = collectMentionedBusinessNames(blocks, "אקספרס הובלות");
    assert.ok(names.includes("נועם הובלות"));
    assert.ok(names.includes("אקספרס הובלות"));
  });
});