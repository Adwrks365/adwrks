import type { PlannedAiQuery } from "./build-ai-queries";
import type { AiQueryResult } from "./types";

/** Generic demo answers — not tuned to any specific customer domain. */
export function mockAiAnswers(
  domain: string,
  queries: PlannedAiQuery[],
): AiQueryResult[] {
  const now = new Date().toISOString();
  const hash = domain.split("").reduce((n, c) => n + c.charCodeAt(0), 0);
  const mentionDiscovery = hash % 3 !== 0;

  return queries.map((q, index) => {
    const isBrand = q.kind === "brand_recognition";
    if (isBrand) {
      return {
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider: "openai",
        checkedAt: now,
        verdict: "mentioned",
        businessMentioned: true,
        officialSiteCited: true,
        summary: "המודל זיהה את העסק לפי השם והתאר את השירות בקווים כלליים.",
        citations: [{ title: domain, url: `https://${domain}/` }],
      };
    }
    const mentioned = mentionDiscovery && index === 0;
    const cited = mentioned && hash % 2 === 0;
    return {
      id: q.id,
      kind: q.kind,
      query: q.query,
      provider: index % 2 === 0 ? "openai" : "gemini",
      checkedAt: now,
      verdict: mentioned ? (cited ? "site_cited" : "mentioned") : "competitor_cited",
      businessMentioned: mentioned,
      officialSiteCited: cited,
      summary: mentioned
        ? "העסק הופיע בין האפשרויות בתשובת הגילוי."
        : "בתשובת הגילוי הופיעו בעיקר אפשרויות אחרות.",
      citations: cited ? [{ title: domain, url: `https://${domain}/` }] : [],
    };
  });
}