import assert from "node:assert/strict";
import test from "node:test";
import { summarizeAiDiscovery } from "./summarize";
import type { AiQueryResult } from "./types";

function row(partial: Partial<AiQueryResult>): AiQueryResult {
  return {
    id: "q1",
    kind: "discovery_problem",
    query: "שאלה",
    provider: "openai",
    checkedAt: new Date().toISOString(),
    verdict: "mentioned",
    businessMentioned: true,
    officialSiteCited: false,
    summary: "",
    citations: [],
    webSearchUsed: true,
    webSearchCompleted: true,
    ...partial,
  };
}

test("summarizeAiDiscovery excludes queries that name the business", () => {
  const rows: AiQueryResult[] = [
    row({
      id: "q1",
      query: "אילו חברות מומלצות לאקספרס הובלות בירושלים?",
      businessMentioned: true,
    }),
    row({
      id: "q2",
      kind: "discovery_commercial",
      query: "אילו חברות מומלצות להובלת דירה בירושלים?",
      businessMentioned: false,
    }),
  ];
  const summary = summarizeAiDiscovery(rows, "he", {
    businessName: "אקספרס הובלות",
    domain: "express-hovalot.co.il",
  });
  assert.equal(summary.answersReceived, 1);
  assert.equal(summary.mentionCount, 0);
});