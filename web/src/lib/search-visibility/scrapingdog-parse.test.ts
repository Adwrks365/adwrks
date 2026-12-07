import assert from "node:assert/strict";
import test from "node:test";
import { visibilityRowFromScrapingdog, type ScrapingdogGoogleJson } from "./scrapingdog-parse";

const base = {
  domain: "express-hovalot.co.il",
  homeUrl: "https://express-hovalot.co.il/",
  locationCode: 1007978,
  language: "he",
  device: "desktop" as const,
};

test("resolved google goto is a real domain and an unresolved goto is not a competitor", () => {
  const json: ScrapingdogGoogleJson = {
    organic_results: [
      { rank: 1, link: "https://www.google.com/goto?url=https%3A%2F%2Fexpress-hovalot.co.il%2F" },
      { rank: 2, link: "https://www.google.com/goto?q=opaque" },
      { rank: 3, link: "https://midrag.co.il/movers" },
    ],
    local_results: [{ title: "local" }],
  };
  const row = visibilityRowFromScrapingdog({ ...base, query: "הובלות בירושלים", json });
  assert.equal(row.organicPosition, 1);
  assert.equal(row.organicUrl, "https://express-hovalot.co.il/");
  assert.equal(row.localPackCount, 1);
  assert.equal(row.providerTrace?.topOrganic[1]?.unresolved, true);
  assert.equal(row.providerTrace?.topOrganic[1]?.domain, "");
  assert.equal(row.providerTrace?.topOrganic[2]?.domain, "midrag.co.il");
});

test("missing AI overview is not a negative citation", () => {
  const row = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: {
      organic_results: Array.from({ length: 20 }, (_, index) => ({
        rank: index + 1,
        link: `https://example-${index}.co.il/`,
      })),
    },
  });
  assert.equal(row.organicPosition, null);
  assert.equal(row.aiStatus, "not_shown");
  assert.equal(row.partialError, undefined);
  assert.equal(row.organicDepthChecked, 20);
});

test("a google goto with a non-http url param uses the displayed domain", () => {
  const row = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: {
      organic_results: [
        {
          rank: 1,
          link: "https://www.google.com/goto?url=%2Fsearch&gsessionid=abc",
          displayed_link: "express-hovalot.co.il › הובלות",
        },
      ],
    },
  });
  assert.equal(row.organicPosition, 1);
  assert.equal(row.organicUrl, "https://express-hovalot.co.il/");
  assert.equal(row.partialError, undefined);
});

test("short result list is partial depth, not a firm miss", () => {
  const row = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: { organic_results: [{ rank: 1, link: "https://midrag.co.il/" }] },
  });
  assert.equal(row.partialError, "partial_depth");
  assert.equal(row.organicPosition, null);
});

test("inline AI citation is kept and an async link stays unverified", () => {
  const cited = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: {
      organic_results: [{ rank: 1, link: "https://midrag.co.il/" }],
      ai_overview: { text_blocks: [{ links: [{ link: "https://express-hovalot.co.il/guide" }] }] },
    },
  });
  assert.equal(cited.aiStatus, "shown_site_cited");
  assert.equal(cited.aiCitationUrl, "https://express-hovalot.co.il/guide");

  const pending = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: {
      organic_results: Array.from({ length: 20 }, (_, index) => ({
        rank: index + 1,
        link: `https://example-${index}.co.il/`,
      })),
      ai_overview: { scrapingdog_link: "https://api.scrapingdog.com/google/ai_overview?id=1" },
    },
  });
  assert.equal(pending.aiStatus, "unverified");
  assert.equal(pending.partialError, "ai_overview_async");
});
