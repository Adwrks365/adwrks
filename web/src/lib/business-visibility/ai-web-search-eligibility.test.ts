import assert from "node:assert/strict";
import test from "node:test";
import { aiAnswerCountsTowardVerifiedVisibility } from "./ai-web-search-eligibility";
import type { AiQueryResult } from "./types";

function row(partial: Partial<AiQueryResult> & Pick<AiQueryResult, "kind">): AiQueryResult {
  const { kind, ...rest } = partial;
  return {
    id: "1",
    kind,
    query: "q",
    provider: "openai",
    checkedAt: "",
    verdict: "mentioned",
    businessMentioned: true,
    officialSiteCited: false,
    summary: "x",
    citations: [],
    ...rest,
  };
}

test("excludes discovery answers when web search did not complete", () => {
  assert.equal(
    aiAnswerCountsTowardVerifiedVisibility(
      row({ kind: "discovery_problem", webSearchUsed: true, webSearchCompleted: false }),
    ),
    false,
  );
  assert.equal(
    aiAnswerCountsTowardVerifiedVisibility(
      row({ kind: "discovery_problem", webSearchUsed: false, webSearchCompleted: undefined }),
    ),
    false,
  );
  assert.equal(
    aiAnswerCountsTowardVerifiedVisibility(
      row({ kind: "discovery_problem", webSearchUsed: true, webSearchCompleted: true }),
    ),
    true,
  );
});