import assert from "node:assert/strict";
import test from "node:test";
import type { VisibilityRow } from "@/lib/search-visibility/types";
import { buildVisibilityRecommendations, describeGoogleAiOverviews, organicHeadline } from "./report-summary";
import type { AiQueryResult } from "./types";

function row(over: Partial<VisibilityRow>): VisibilityRow {
  return {
    query: "q",
    organicPosition: null,
    organicUrl: null,
    organicPageLabel: null,
    organicPageNumber: null,
    aiStatus: "not_shown",
    organicDepthChecked: 20,
    ...over,
  };
}

const liveRows: VisibilityRow[] = [
  row({ query: "שירותי הובלה בירושלים", organicDepthChecked: 19, aiStatus: "shown_site_not_cited" }),
  row({ query: "חברת הובלות בירושלים", aiStatus: "not_shown" }),
  row({ query: "הובלת דירה בירושלים", aiStatus: "unverified" }),
];

test("headline: site absent for all three phrases, scoped to the search location", () => {
  assert.equal(
    organicHeadline({ locale: "he", rows: liveRows, locationLabel: "ירושלים, ישראל" }),
    "בבדיקה מירושלים, האתר לא נמצא בתוצאות האורגניות שהתקבלו לשלושת הביטויים.",
  );
});

test("headline: found for every phrase reports the best position", () => {
  const rows = [
    row({ organicPosition: 7, organicUrl: "https://x.co.il/" }),
    row({ organicPosition: 11, organicUrl: "https://x.co.il/a" }),
    row({ organicPosition: 4, organicUrl: "https://x.co.il/b" }),
  ];
  assert.equal(
    organicHeadline({ locale: "he", rows, locationLabel: "ירושלים" }),
    "בבדיקה מירושלים, האתר נמצא בתוצאות האורגניות לכל שלושת הביטויים — הגבוה ביותר במקום 4.",
  );
});

test("headline: partial run names the missing provider result", () => {
  const rows = [
    row({ organicPosition: 7, organicUrl: "https://x.co.il/" }),
    row({ partialError: "timeout", aiStatus: "unverified" }),
    row({}),
  ];
  assert.equal(
    organicHeadline({ locale: "he", rows, locationLabel: "ירושלים" }),
    "בבדיקה מירושלים, האתר נמצא ב־1 מתוך 2 ביטויים — הגבוה ביותר במקום 7. עבור ביטוי אחד לא התקבלו תוצאות חיפוש בבדיקה זו.",
  );
});

test("AI overview sentence covers mixed states in words", () => {
  assert.equal(
    describeGoogleAiOverviews(liveRows, "he"),
    "הוצגה סקירה אחת והאתר לא צוטט בה. בביטוי נוסף לא הוצגה סקירה, ובביטוי אחד לא ניתן היה לאמת.",
  );
  assert.equal(
    describeGoogleAiOverviews([row({}), row({})], "he"),
    "לא הוצגה סקירת AI לאף אחד מהביטויים שנבדקו.",
  );
});

test("first step while the gap is open is the rank-tracker comparison; no duplicates", () => {
  const discovery: AiQueryResult[] = [
    {
      id: "q1",
      kind: "discovery_problem",
      query: "אילו חברות מומלצות להובלות בירושלים?",
      provider: "openai",
      checkedAt: "",
      verdict: "competitor_cited",
      businessMentioned: false,
      officialSiteCited: false,
      summary: "",
      citations: [],
    },
  ];
  const recs = buildVisibilityRecommendations({
    locale: "he",
    homeUrl: "https://x.co.il/",
    services: ["הובלות"],
    area: "ירושלים",
    googleRows: liveRows,
    discoveryRows: discovery,
    rich: [],
  });
  assert.match(recs[0]!.action, /מעקב דירוגים|גוגל/);
  assert.doesNotMatch(recs[0]!.saw, /לא הוכחה היעדרות כללית/);
  assert.doesNotMatch(recs[0]!.action, /אותו מיקום ומכשיר/);
  assert.equal(recs[0]!.pageUrl, undefined);
  assert.equal(new Set(recs.map((r) => r.action)).size, recs.length);
  assert.ok(recs.every((r) => !r.action.includes("לחזק עמוד שירות")));
});

test("page-specific step requires an identified page", () => {
  const recs = buildVisibilityRecommendations({
    locale: "he",
    homeUrl: "https://x.co.il/",
    services: [],
    area: null,
    googleRows: [row({ query: "הובלות", organicPosition: 8, organicUrl: "https://x.co.il/moving/" })],
    discoveryRows: [],
    rich: [],
  });
  assert.equal(recs.length, 1);
  assert.equal(recs[0]!.pageUrl, "https://x.co.il/moving/");
  assert.match(recs[0]!.saw, /לעמוד שדורג בגוגל מופיע במקום 8/);
});
