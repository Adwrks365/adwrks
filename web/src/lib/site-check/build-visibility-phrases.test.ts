import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildVisibilityPhrases } from "./build-visibility-phrases";
import type { BusinessProfile } from "@/lib/business-visibility/types";
import type { AnalyzablePage } from "./findings";

function jerusalemMoverProfile(): BusinessProfile {
  return {
    businessName: "דמו הובלות",
    domain: "demo-movers.example",
    homeUrl: "https://demo-movers.example/",
    businessModel: "local",
    offerings: ["הובלות", "הובלות דירה"],
    audience: null,
    siteLanguages: ["he"],
    serviceAreas: ["ירושלים"],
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
}

function minimalPage(h1: string): AnalyzablePage {
  return {
    url: "https://demo-movers.example/",
    label: "בית",
    role: "home",
    parsed: {
      title: h1,
      h1: [h1],
      metaDescription: "",
      robots: "",
      links: [],
      navLinks: [],
      hasForm: false,
      hasPurchaseCta: false,
      telHrefs: [],
      hasWhatsapp: false,
      contactPhones: [],
      heroImages: [],
      visibleTextLength: 120,
    },
    headerRobots: "",
    truncated: false,
    readable: true,
    isEntry: true,
  };
}

describe("buildVisibilityPhrases local mover", () => {
  it("suggests core, commercial, and specific local phrases without domain rules", () => {
    const phrases = buildVisibilityPhrases({
      pages: [minimalPage("הובלות בירושלים מקצועיות")],
      siteKind: "service",
      locale: "he",
      profile: jerusalemMoverProfile(),
    });
    assert.equal(phrases.length, 3);
    assert.match(phrases[0]!.text, /הובלות/);
    assert.match(phrases[1]!.text, /מומלצות/);
    assert.match(phrases[2]!.text, /ירושלים/);
    assert.ok(!phrases.some((p) => /\b20\d{2}\b/.test(p.text)));
  });
});