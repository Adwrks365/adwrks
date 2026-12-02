import type { PlannedAiQuery } from "./build-ai-queries";
import type { AiQueryResult } from "./types";

/** Generic demo answers — not tuned to any specific customer domain. */
function demoScenario(): string | undefined {
  return process.env.BUSINESS_VISIBILITY_DEMO_SCENARIO;
}

function isExpressDemo(domain: string): boolean {
  const scenario = demoScenario();
  return (
    scenario === "express_hovalot" ||
    scenario === "express_clarity" ||
    domain.replace(/^www\./i, "").toLowerCase() === "express-hovalot.co.il"
  );
}

function isClarityAcceptance(): boolean {
  return demoScenario() === "express_clarity";
}

export function mockAiAnswers(
  domain: string,
  queries: PlannedAiQuery[],
): AiQueryResult[] {
  const now = new Date().toISOString();
  const express = isExpressDemo(domain);
  const clarity = isClarityAcceptance();
  const home = `https://${domain.replace(/^www\./, "")}/`;
  const hash = domain.split("").reduce((n, c) => n + c.charCodeAt(0), 0);
  const mentionDiscovery = express && !clarity ? true : clarity ? false : hash % 3 !== 0;

  return queries.map((q, index) => {
    const isBrand = q.kind === "brand_recognition";
    if (isBrand) {
      if (clarity) {
        return {
          id: q.id,
          kind: q.kind,
          query: q.query,
          provider: "openai",
          checkedAt: now,
          verdict: "unverified",
          businessMentioned: true,
          officialSiteCited: false,
          summary:
            "### מידע כללי\n" +
            "**חברות הובלות** פועלות באזור ירושלים ומציעות שירותי הובלה למשרדים ולדירות. " +
            "`הובלות בירושלים` הוא ביטוי חיפוש נפוץ ולא בהכרח שם עסק.",
          citations: [],
        };
      }
      return {
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider: "openai",
        checkedAt: now,
        verdict: "mentioned",
        businessMentioned: true,
        officialSiteCited: true,
        summary: express
          ? "המודל מזהה את אקספרס הובלות כחברת הובלות בירושלים ומתאר את השירותים העיקריים."
          : "המודל זיהה את העסק לפי השם והתאר את השירות בקווים כלליים.",
        citations: [{ title: domain, url: home }],
      };
    }
    const mentioned = clarity ? false : mentionDiscovery && index === 0;
    const cited = mentioned && hash % 2 === 0;
    const missing = clarity && index === 1;
    return {
      id: q.id,
      kind: q.kind,
      query: q.query,
      provider: index % 2 === 0 ? "openai" : "gemini",
      checkedAt: now,
      verdict: missing ? "unverified" : mentioned ? (cited ? "site_cited" : "mentioned") : "competitor_cited",
      businessMentioned: missing ? null : mentioned,
      officialSiteCited: cited,
      summary: missing
        ? ""
        : clarity
          ? index === 0
            ? "חברות הובלות מקומיות בירושלים מציעות הובלות דירה ומשרדים. שירותים טובים כוללים בדרך כלל: 1."
            : "> בתשובה הופיעו **חברות הובלות** אחרות בירושלים.\n\nללא אזכור לדומיין שנבדק."
          : mentioned
            ? "העסק הופיע בין האפשרויות בתשובת הגילוי."
            : "בתשובת הגילוי הופיעו בעיקר אפשרויות אחרות.",
      citations:
        clarity && index === 0
          ? [
              {
                title: "הובלות בירושלים",
                url: "https://adwrks.co.il/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
              },
            ]
          : cited
            ? [{ title: domain, url: home }]
            : [],
      rawError: missing ? "provider_timeout" : undefined,
    };
  });
}