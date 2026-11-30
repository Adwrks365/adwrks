import type { AiQueryResult } from "./types";

export function aiAnswersUnavailable(queries: readonly AiQueryResult[]): boolean {
  return queries.length > 0 && queries.every((q) => q.verdict === "unverified");
}