import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { classifyAnswerSignals } from "./ai-answer-classify";
import { businessMentionAliases, textMentionsBusiness } from "./mention-aliases";
import { isPricingOrGenericHeading } from "./content-offerings";
import { isServiceCandidate } from "./service-candidates";
import { buildAiQueries, brandRecognitionPlace } from "./build-ai-queries";
import type { BusinessProfile } from "./types";

const SOV_PROFILE: BusinessProfile = {
  businessName: "SOV BEAUTY SPA",
  domain: "sov-spa.co.il",
  homeUrl: "https://sov-spa.co.il/",
  businessModel: "local",
  offerings: ["עיסוי ראש יפני", "עיסוי ראש עם מים"],
  audience: null,
  siteLanguages: ["he"],
  serviceAreas: ["רמת גן"],
  physicalLocation: "רמת גן",
  targetMarket: {
    countryCode: "IL",
    countryLabel: "ישראל",
    searchLanguage: "he",
    label: "ישראל",
  },
  alternateMarkets: [],
  needsMarketConfirmation: false,
  marketQuestion: null,
  confidence: "high",
  evidence: [],
};

describe("AI mention false positives (SOV SPA)", () => {
  const competitorAnswer = `למי שמחפש ספא באזור מומלצים:
1. Yam Spa ברמת גן
2. Head Spa Eilat
3. ספאים מקומיים נוספים.`;

  it("does not treat competitor-only spa list as SOV mention", () => {
    const aliases = businessMentionAliases(SOV_PROFILE.businessName, SOV_PROFILE.domain);
    assert.equal(textMentionsBusiness(competitorAnswer, aliases), false);
    const signals = classifyAnswerSignals({
      text: competitorAnswer,
      domain: SOV_PROFILE.domain,
      businessName: SOV_PROFILE.businessName,
      kind: "brand_recognition",
      locale: "he",
      officialSiteCited: false,
      apiCitations: [],
      expectedCountryLabel: "ישראל",
    });
    assert.equal(signals.businessMentioned, false);
    assert.equal(signals.mentionEvidence, null);
  });
});

describe("service / offering extraction noise", () => {
  it("rejects wellness marketing headings", () => {
    assert.equal(isPricingOrGenericHeading("הרווחה וחוויית הפינוק"), true);
    assert.equal(isServiceCandidate("הרווחה וחוויית הפינוק"), false);
  });
});

describe("geo-aligned AI queries", () => {
  it("uses Ramat Gan in brand question for local SOV", () => {
    const queries = buildAiQueries(SOV_PROFILE, "he");
    const brand = queries.find((q) => q.kind === "brand_recognition");
    assert.ok(brand?.query.includes("רמת גן"));
    assert.equal(brandRecognitionPlace(SOV_PROFILE), "רמת גן");
  });

  it("does not pin nationwide services to office city", () => {
    const adwrks: BusinessProfile = {
      ...SOV_PROFILE,
      businessName: "Adwrks 365",
      domain: "adwrks.co.il",
      businessModel: "services",
      serviceAreas: ["ישראל"],
      physicalLocation: "כרמיאל",
    };
    assert.equal(brandRecognitionPlace(adwrks), "ישראל");
  });
});