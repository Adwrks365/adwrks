import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isGoogleRedirectUrl, resolveSerpUrl } from "./goto-url";
import { parseSerpItems, serpResultHost, topOrganicForTrace, type SerpItem } from "./parse-serp-items";

const GOTO_OPAQUE = "https://www.google.com/goto?sig=AOvVaw0xyz&ved=2ahUKEwi";
const GOTO_WITH_TARGET = `https://www.google.com/url?q=${encodeURIComponent("https://www.example.co.il/services/")}&sa=U`;

describe("resolveSerpUrl", () => {
  it("leaves ordinary URLs alone", () => {
    assert.deepEqual(resolveSerpUrl("https://example.co.il/a"), { url: "https://example.co.il/a", unresolved: false });
    assert.equal(isGoogleRedirectUrl("https://www.google.com/search?q=x"), false);
  });

  it("reads the destination from a redirect parameter", () => {
    assert.deepEqual(resolveSerpUrl(GOTO_WITH_TARGET), {
      url: "https://www.example.co.il/services/",
      unresolved: false,
    });
  });

  it("flags opaque google.com/goto links as unresolved", () => {
    assert.equal(isGoogleRedirectUrl(GOTO_OPAQUE), true);
    assert.deepEqual(resolveSerpUrl(GOTO_OPAQUE), { url: GOTO_OPAQUE, unresolved: true });
  });
});

describe("parseSerpItems with redirect links", () => {
  it("matches the site through a resolvable redirect", () => {
    const items: SerpItem[] = [
      { type: "organic", rank_group: 1, url: "https://other.co.il/", domain: "other.co.il" },
      { type: "organic", rank_group: 2, url: GOTO_WITH_TARGET, domain: "www.google.com" },
    ];
    const parsed = parseSerpItems(items, "example.co.il", "https://example.co.il/");
    assert.equal(parsed.position, 2);
    assert.equal(parsed.url, "https://www.example.co.il/services/");
    assert.equal(parsed.unresolvedOrganic, 0);
  });

  it("falls back to the provider domain field when the URL is an opaque redirect", () => {
    assert.equal(serpResultHost({ url: GOTO_OPAQUE, domain: "www.example.co.il" }), "example.co.il");
    const parsed = parseSerpItems(
      [{ type: "organic", rank_group: 3, url: GOTO_OPAQUE, domain: "www.example.co.il" }],
      "example.co.il",
      "https://example.co.il/",
    );
    assert.equal(parsed.position, 3);
  });

  it("counts unidentifiable results instead of concluding not found", () => {
    const items: SerpItem[] = [
      { type: "organic", rank_group: 1, url: "https://other.co.il/", domain: "other.co.il" },
      { type: "organic", rank_group: 2, url: GOTO_OPAQUE, domain: "www.google.com" },
      { type: "organic", rank_group: 3, url: GOTO_OPAQUE },
    ];
    const parsed = parseSerpItems(items, "example.co.il", "https://example.co.il/");
    assert.equal(parsed.position, null);
    assert.equal(parsed.unresolvedOrganic, 2);
    const trace = topOrganicForTrace(items);
    assert.equal(trace.filter((t) => t.unresolved).length, 2);
  });

  it("marks an AI overview unverified when uncited references are unresolved", () => {
    const parsed = parseSerpItems(
      [
        {
          type: "ai_overview",
          references: [{ url: "https://other.co.il/" }, { url: GOTO_OPAQUE }],
        } as SerpItem,
      ],
      "example.co.il",
      "https://example.co.il/",
    );
    assert.equal(parsed.aiStatus, "unverified");
  });

  it("still reports cited when a resolvable reference is the site", () => {
    const parsed = parseSerpItems(
      [{ type: "ai_overview", references: [{ url: GOTO_OPAQUE }, { url: GOTO_WITH_TARGET }] } as SerpItem],
      "example.co.il",
      "https://example.co.il/",
    );
    assert.equal(parsed.aiStatus, "shown_site_cited");
  });
});
