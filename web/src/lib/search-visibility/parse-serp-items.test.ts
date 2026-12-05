import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ORGANIC_DEPTH, parseSerpItems } from "./parse-serp-items";

describe("parseSerpItems organic rank_group", () => {
  it("uses rank_group when rank_absolute is inflated by SERP features", () => {
    const items = [
      { type: "featured_snippet", rank_absolute: 1 },
      ...Array.from({ length: 6 }, (_, i) => ({
        type: "organic",
        rank_group: i + 1,
        rank_absolute: i + 1,
        url: `https://other-${i + 1}.example/`,
      })),
      {
        type: "organic",
        rank_group: 7,
        rank_absolute: 25,
        url: "https://customer.example/service",
      },
    ];
    const parsed = parseSerpItems(items, "customer.example", "https://customer.example/");
    assert.equal(parsed.position, 7);
    assert.equal(parsed.organicPageNumber, 1);
    assert.equal(parsed.url, "https://customer.example/service");
    assert.ok(parsed.organicCount <= ORGANIC_DEPTH);
  });

  it("ignores organic beyond checked depth", () => {
    const items = Array.from({ length: 25 }, (_, i) => ({
      type: "organic",
      rank_group: i + 1,
      rank_absolute: i + 1,
      url: `https://a${i}.example/`,
    }));
    const parsed = parseSerpItems(items, "missing.example", "https://missing.example/");
    assert.equal(parsed.position, null);
    assert.equal(parsed.organicCount, ORGANIC_DEPTH);
  });

  it("reports zero organic depth when SERP has no organic items", () => {
    const parsed = parseSerpItems([{ type: "knowledge_graph" } as never], "x.example", "https://x.example/");
    assert.equal(parsed.organicCount, 0);
    assert.equal(parsed.position, null);
  });

  it("parses AI overview citations when asynchronous_ai_overview is true but references are present", () => {
    const parsed = parseSerpItems(
      [
        {
          type: "ai_overview",
          asynchronous_ai_overview: true,
          references: [{ url: "https://customer.example/page" }],
        },
        { type: "organic", rank_group: 1, url: "https://other.example/" },
      ],
      "customer.example",
      "https://customer.example/",
    );
    assert.equal(parsed.aiStatus, "shown_site_cited");
  });
});