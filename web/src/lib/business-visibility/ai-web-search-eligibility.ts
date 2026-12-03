import type { AiQueryKind, AiQueryResult } from "./types";

/** OpenAI discovery + brand questions are only trustworthy when web search actually ran. */
export function aiQueryRequiresWebSearch(kind: AiQueryKind): boolean {
  return kind === "discovery_problem" || kind === "discovery_commercial" || kind === "brand_recognition";
}

export function aiAnswerCountsTowardVerifiedVisibility(row: AiQueryResult): boolean {
  if (row.rawError) return false;
  if (row.businessMentioned === null) return false;
  if (!aiQueryRequiresWebSearch(row.kind)) return true;
  if (row.webSearchUsed !== true) return false;
  if (row.webSearchCompleted === false) return false;
  return true;
}