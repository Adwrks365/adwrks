import assert from "node:assert/strict";
import test from "node:test";
import { parsePageHtml } from "../site-check/parse-page";
import type { AnalyzablePage } from "../site-check/findings";
import { discoverPublicProfiles } from "./discover-profiles";
import { mergeProfileFindings } from "./search-public-profiles";
import { buildOpportunities, summarizeAiDiscovery } from "./summarize";

const domain = "example.com";
const url = `https://${domain}/`;

function profileForLink(link: string, platform = "Google Maps") {
  const parsed = parsePageHtml(`<footer><a href="${link}"><svg></svg></a></footer>`, url);
  const page: AnalyzablePage = {
    url, label: "Home", role: "home", parsed, headerRobots: "", truncated: false, readable: true,
  };
  return discoverPublicProfiles({
    locale: "he", domain, businessModel: "local", pages: [page],
  }).find((row) => row.platform === platform)!;
}

test("recognizes a g.page profile from an icon-only footer link", () => {
  const link = "https://g.page/r/CdJvzAKxu8IYEAE";
  const result = profileForLink(link);
  assert.equal(result.url, link);
  assert.equal(result.status, "site_linked");
});

test("preserves Maps listing IDs and excludes general maps and unrelated hosts", () => {
  const listing = "https://www.google.com/maps?cid=123";
  assert.equal(profileForLink(listing).url, listing);
  assert.equal(profileForLink("https://maps.app.goo.gl/listing123").status, "site_linked");
  assert.equal(profileForLink("https://www.google.com/maps/search/?api=1&q=Tel+Aviv").status, "not_found");
  assert.equal(profileForLink("https://g.page.example.com/r/listing123").status, "not_found");
});

test("preserves a Facebook profile's numeric ID", () => {
  const profile = "https://www.facebook.com/profile.php?id=12345";
  assert.equal(profileForLink(profile, "Facebook").url, profile);
});

test("shows a possible public match even when the site did not link to it", () => {
  const absent = profileForLink("https://www.google.com/maps/");
  const possible = { ...absent, url: "https://maps.app.goo.gl/listing123", status: "needs_verification" as const };
  const result = mergeProfileFindings([absent], {
    enabled: true,
    searchRan: true,
    partial: false,
    queriesSucceeded: 2,
    queriesTotal: 2,
    failedQueries: [],
    note: "",
    findings: [],
    possibleMatches: [possible],
    externalWebMentions: [],
  });
  assert.deepEqual(result.possibleProfileMatches, [possible]);
  assert.equal(result.profiles.find((p) => p.url === possible.url), undefined);
});

test("an unavailable search does not produce an unsupported visibility recommendation", () => {
  const opportunities = buildOpportunities({
    locale: "he",
    profile: { offerings: [] },
    ai: summarizeAiDiscovery([], "he"),
    google: null,
    rich: [],
  });
  assert.deepEqual(opportunities, []);
});
