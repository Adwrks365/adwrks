import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { instagramProfileHandle, normalizePresenceUrl, presenceProfileKey } from "./external-presence-match";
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
      note: "",
      findings: [],
      possibleMatches: [duplicate],
      externalWebMentions: [],
    });
    assert.equal(result.possibleProfileMatches.length, 0);
    assert.equal(result.counts.linkedFromSite, 1);
  });
});