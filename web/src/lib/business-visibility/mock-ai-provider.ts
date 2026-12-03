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
    scenario === "express_regression" ||
    domain.replace(/^www\./i, "").toLowerCase() === "express-hovalot.co.il"
  );
}

function isClarityAcceptance(): boolean {
  return demoScenario() === "express_clarity";
}

function isRegressionAcceptance(): boolean {
  return demoScenario() === "express_regression";
}

const REGRESSION_LONG_ANSWER =
  "**חברות מומלצות להובלת דירה בירושלים כוללות בדרך כלל:\n\n" +
  "1. **אקספרס הובלות** — הובלות דירה ומשרדים, שירות מקומי בירושלים.\n" +
  "2. חברות נוספות באזור עם צי ופריטה.\n\n" +
  "«לפני הזמנה» בדקו מחיר, זמינות ו`ביטוח תכולה`.\n" +
  "לפירוט ראו https://www.google.com/search?q=%D7%94%D7%95%D7%91%D7%9C%D7%95%D7%AA+%D7%99%D7%A8%D7%95%D7%A9%D7%9C%D7%99%D7%9D";

const GOOGLE_SEARCH =
  "https://www.google.com/search?q=%D7%94%D7%95%D7%91%D7%9C%D7%95%D7%AA+%D7%99%D7%A8%D7%95%D7%A9%D7%9C%D7%99%D7%9D";

const NISSIM_MAPS_A =
  "https://www.google.com/maps/place/%D7%A0%D7%99%D7%A1%D7%99%D7%9D+%D7%96%D7%A8%D7%92%D7%A8%D7%99/@31.78,35.21,15z";
const NISSIM_MAPS_B =
  "https://www.google.com/maps/place/%D7%A0%D7%99%D7%A1%D7%99%D7%9D+%D7%96%D7%A8%D7%92%D7%A8%D7%99/data=!4m2!3m1";
const OTHER_MAPS = "https://maps.google.com/?cid=4471100223";

/** Reproduces the live 2.12.2026 output: broken lists, repeated map labels, echo-only brand answer. */
function expressLiveAnswers(queries: PlannedAiQuery[]): AiQueryResult[] {
  const now = new Date().toISOString();
  let discoveryIndex = 0;
  return queries.map((q) => {
    if (q.kind === "brand_recognition") {
      return {
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider: "openai",
        checkedAt: now,
        verdict: "mentioned",
        businessMentioned: true,
        officialSiteCited: false,
        summary: `${q.query.replace(/\?$/, "")} — אקספרס הובלות לדירות מציעים שירותי הובלה ללקוחות שצריכים הובלה.`,
        citations: [],
      };
    }
    const i = discoveryIndex++;
    if (i === 0) {
      return {
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider: "openai",
        checkedAt: now,
        verdict: "competitor_cited",
        businessMentioned: false,
        officialSiteCited: false,
        summary:
          "**הנה כמה חברות מומלצות להובלות בירושלים:**\n\n" +
          `1. **[ניסים זרגרי](${NISSIM_MAPS_A})** — הובלות דירה ומשרדים בירושלים, כולל פירוק והרכבה.\n` +
          `2. _הובלות המלך_ ([google.com](${OTHER_MAPS})) — מתמחים בהובלת דירה בירושלים ובסביבה.\n` +
          "3. **\n\n" +
          "לפני שבוחרים, כדאי להשוות מחיר, ביטוח תכולה וזמינות בתאריך הרצוי. מומלצות: 4.",
        citations: [
          { title: "google.com", url: NISSIM_MAPS_A },
          { title: "google.com", url: NISSIM_MAPS_B },
          { title: "google.com", url: OTHER_MAPS },
          { title: "www.google.com", url: GOOGLE_SEARCH },
          { title: "google.com", url: GOOGLE_SEARCH },
        ],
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
      officialSiteCited: false,
      summary:
        "בירושלים יש כמה חברות שמציעות הובלות קטנות. **אקספרס הובלות** מציעה הובלות קטנות ומשלוח פריטים בודדים בעיר. " +
        `גם [הובלות המלך](${OTHER_MAPS}) מציעה שירות דומה. כדאי לבקש הצעת מחיר מכמה חברות ולוודא שיש ביטוח.`,
      citations: [
        { title: "google.com", url: OTHER_MAPS },
        { title: "www.google.com", url: GOOGLE_SEARCH },
        { title: "google.com", url: `${GOOGLE_SEARCH}&hl=he` },
      ],
    };
  });
}

function tagMockWebSearch(rows: AiQueryResult[]): AiQueryResult[] {
  return rows.map((row) => ({
    ...row,
    webSearchUsed: !row.rawError,
    webSearchCompleted: !row.rawError,
  }));
}

export function mockAiAnswers(
  domain: string,
  queries: PlannedAiQuery[],
): AiQueryResult[] {
  if (demoScenario() === "express_live") return tagMockWebSearch(expressLiveAnswers(queries));
  const now = new Date().toISOString();
  const express = isExpressDemo(domain);
  const clarity = isClarityAcceptance();
  const regression = isRegressionAcceptance();
  const home = `https://${domain.replace(/^www\./, "")}/`;
  const hash = domain.split("").reduce((n, c) => n + c.charCodeAt(0), 0);
  const mentionDiscovery = express && !clarity && !regression ? true : clarity || regression ? false : hash % 3 !== 0;

  return tagMockWebSearch(queries.map((q, index) => {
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
        officialSiteCited: regression ? false : true,
        summary: express
          ? "המודל מזהה את אקספרס הובלות כחברת הובלות בירושלים ומתאר את השירותים העיקריים."
          : "המודל זיהה את העסק לפי השם והתאר את השירות בקווים כלליים.",
        citations: regression ? [] : [{ title: domain, url: home }],
      };
    }

    if (regression && index === 0) {
      return {
        id: q.id,
        kind: q.kind,
        query: q.query,
        provider: "openai",
        checkedAt: now,
        verdict: "mentioned",
        businessMentioned: true,
        officialSiteCited: false,
        summary: REGRESSION_LONG_ANSWER,
        citations: [
          { title: "www.google.com", url: GOOGLE_SEARCH },
          { title: "google.com", url: GOOGLE_SEARCH },
          {
            title: "הובלות בירושלים",
            url: "https://adwrks.co.il/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
          },
        ],
      };
    }

    const mentioned = clarity ? false : regression ? index === 0 : mentionDiscovery && index === 0;
    const cited = mentioned && hash % 2 === 0 && !regression;
    const missing = (clarity && index === 1) || (regression && index === 2);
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
          : regression && index === 1
            ? "בירושלים פועלות כמה חברות הובלות; מומלץ להשוות מחיר ושירות."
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
  }));
}