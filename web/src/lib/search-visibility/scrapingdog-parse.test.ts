import assert from "node:assert/strict";
import test from "node:test";
import { mergeScrapingdogPages, visibilityRowFromScrapingdog, type ScrapingdogGoogleJson } from "./scrapingdog-parse";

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

test("page two keeps the original page rank plus ten and ignores local pack rows", () => {
  const merged = mergeScrapingdogPages([
    {
      organic_results: [{ rank: 1, link: "https://midrag.co.il/" }],
      local_results: [{ title: "local" }],
      pagination: { next: "https://www.google.com/search?start=10" },
    },
    { organic_results: [{ rank: 3, link: "https://express-hovalot.co.il/office" }] },
  ]);
  const row = visibilityRowFromScrapingdog({ ...base, query: "הובלות בירושלים", json: merged });
  assert.equal(row.organicPosition, 13);
  assert.equal(row.organicUrl, "https://express-hovalot.co.il/office");
  assert.equal(row.localPackCount, 1);
  assert.equal(row.providerTrace?.topOrganic.some((item) => item.domain === "midrag.co.il"), true);
});

test("a displayed https link is kept when the google url token is opaque", () => {
  const row = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: {
      organic_results: [
        {
          rank: 4,
          link: "https://www.google.com/url?url=CAESnot-http",
          displayed_link: "https://express-hovalot.co.il/guide › movers",
        },
      ],
    },
  });
  assert.equal(row.organicPosition, 4);
  assert.equal(row.organicUrl, "https://express-hovalot.co.il/guide");
});

test("AI overview references count as citations", () => {
  const row = visibilityRowFromScrapingdog({
    ...base,
    query: "הובלות בירושלים",
    json: {
      organic_results: [{ rank: 1, link: "https://midrag.co.il/" }],
      ai_overview: { references: [{ link: "https://express-hovalot.co.il/ai" }] },
    },
  });
  assert.equal(row.aiStatus, "shown_site_cited");
  assert.equal(row.aiCitationUrl, "https://express-hovalot.co.il/ai");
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
