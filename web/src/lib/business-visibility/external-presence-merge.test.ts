import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  evaluatePublicPresenceMatch,
  instagramProfileHandle,
  normalizePresenceUrl,
  presenceProfileKey,
} from "./external-presence-match";
import { mergeProfileFindings } from "./search-public-profiles";
import type { PublicProfileFinding } from "./types";

describe("presence url dedupe", () => {
  it("treats instagram URL variants as the same profile", () => {
    const a = "https://www.instagram.com/sovbeautyspa/";
    const b = "https://l.instagram.com/?u=https%3A%2F%2Fwww.instagram.com%2Fsovbeautyspa%2F";
    assert.equal(instagramProfileHandle(a), "sovbeautyspa");
    assert.equal(normalizePresenceUrl(a), "instagram.com/sovbeautyspa");
    assert.equal(presenceProfileKey(a, "Instagram"), presenceProfileKey(b, "Instagram"));
  });
});

describe("mergeProfileFindings", () => {
  it("drops possible match when the same profile is linked from the site", () => {
    const fromSite: PublicProfileFinding[] = [
      {
        platform: "Instagram",
        url: "https://www.instagram.com/sovbeautyspa/",
        status: "needs_verification",
        presenceKind: "business_profile",
        linkedFromSite: true,
        sourceType: "קישור יוצא מהאתר",
        evidence: "link",
      },
    ];
    const duplicate: PublicProfileFinding = {
      platform: "Instagram",
      url: "https://instagram.com/sovbeautyspa",
      status: "needs_verification",
      presenceKind: "unverified_match",
      evidence: "search",
    };
    const result = mergeProfileFindings(fromSite, {
      enabled: true,
      searchRan: true,
      partial: false,
      queriesSucceeded: 2,
      queriesTotal: 2,
      failedQueries: [],
      note: "",
      findings: [],
      possibleMatches: [duplicate],
      externalWebMentions: [],
    });
    assert.equal(result.possibleProfileMatches.length, 0);
    assert.equal(result.counts.linkedFromSite, 1);
    const merged = result.profiles.find((p) => p.platform === "Instagram");
    assert.equal(merged?.linkedFromSite, true);
  });
});

describe("evaluatePublicPresenceMatch", () => {
  it("requires corroboration beyond name alone", () => {
    const m = evaluatePublicPresenceMatch({
      url: "https://www.instagram.com/randomspa/",
      title: "Random Spa ברמת גן",
      profile: {
        businessName: "SOV BEAUTY SPA",
        domain: "sov-spa.co.il",
        homeUrl: "https://sov-spa.co.il/",
        businessModel: "local",
        offerings: ["עיסוי ראש"],
        serviceAreas: ["רמת גן"],
        physicalLocation: "רמת גן",
        audience: null,
        siteLanguages: ["he"],
        alternateMarkets: [],
        needsMarketConfirmation: false,
        marketQuestion: null,
        confidence: "high",
        evidence: [],
        targetMarket: { countryCode: "IL", countryLabel: "ישראל", searchLanguage: "he", label: "ישראל" },
      },
    });
    assert.equal(m.verified, false);
  });

  it("verifies when instagram handle matches site link", () => {
    const m = evaluatePublicPresenceMatch({
      url: "https://www.instagram.com/sovbeautyspa/",
      title: "SOV beauty",
      profile: {
        businessName: "SOV BEAUTY SPA",
        domain: "sov-spa.co.il",
        homeUrl: "https://sov-spa.co.il/",
        businessModel: "local",
        offerings: [],
        serviceAreas: [],
        audience: null,
        siteLanguages: ["he"],
        alternateMarkets: [],
        needsMarketConfirmation: false,
        marketQuestion: null,
        confidence: "high",
        evidence: [],
        targetMarket: { countryCode: "IL", countryLabel: "ישראל", searchLanguage: "he", label: "ישראל" },
      },
      siteLinkedProfileUrls: ["https://www.instagram.com/sovbeautyspa/"],
    });
    assert.equal(m.verified, true);
    assert.ok(m.signals.includes("handle"));
  });
});