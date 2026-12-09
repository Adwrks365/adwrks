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
      formHasAccessibleLabels: false,
      contactEmails: [],
      hasMailtoLink: false,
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

function spaProfile(offerings: string[]): BusinessProfile {
  return {
    businessName: "SOV BEAUTY SPA",
    domain: "sov-spa.co.il",
    homeUrl: "https://sov-spa.co.il/",
    businessModel: "local",
    offerings,
    audience: "לקוחות מקומיים",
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
    confidence: "medium",
    evidence: [],
    verifyBusinessName: false,
    verifyServiceAreas: false,
  };
}

describe("buildVisibilityPhrases spa brand", () => {
  it("prefers concrete treatments over menu marketing lines", () => {
    const phrases = buildVisibilityPhrases({
      pages: [minimalPage("SOV BEAUTY SPA")],
      siteKind: "service",
      locale: "he",
      profile: spaProfile([
        "הטיפולים שלנו",
        "עיסוי ראש יפני",
        "ספא ראש יפני",
        "טיפולי פנים",
      ]),
    });
    assert.equal(phrases.length, 3);
    assert.ok(!phrases.some((p) => /שלנו|מומלצות|חברות/i.test(p.text)));
    assert.match(phrases[0]!.text, /עיסוי|ספא|פנים/i);
    assert.match(phrases[1]!.text, /עיסוי|ספא|מים|פנים/i);
  });

  it("does not use business name or contact as search phrases", () => {
    const phrases = buildVisibilityPhrases({
      pages: [
        minimalPage("SOV BEAUTY SPA"),
        {
          ...minimalPage("יצירת קשר"),
          url: "https://sov-spa.co.il/contact/",
          label: "יצירת קשר",
          role: "inner",
          intent: { contact: true, service: false, pricing: false },
        },
      ],
      siteKind: "service",
      locale: "he",
      profile: spaProfile(["עיסוי פנים", "טיפולי גוף"]),
    });
    assert.ok(phrases.length >= 1);
    for (const p of phrases) {
      assert.ok(!/SOV BEAUTY SPA/i.test(p.text), p.text);
      assert.ok(!/יצירת קשר/i.test(p.text), p.text);
    }
    assert.match(phrases[0]!.text, /עיסוי|טיפול/);
  });
});

describe("buildVisibilityPhrases semantic dedupe", () => {
  it("does not fill two slots with subsumed SEO labels when other services exist", () => {
    const profile: BusinessProfile = {
      businessName: "Agency Demo",
      domain: "agency.example",
      homeUrl: "https://agency.example/",
      businessModel: "services",
      offerings: [
        "קידום אתרים אורגני (SEO)",
        "קידום אורגני",
        "פרסום ממומן בגוגל",
        "בניית אתרים",
      ],
      audience: null,
      siteLanguages: ["he"],
      serviceAreas: ["ישראל"],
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
    const phrases = buildVisibilityPhrases({
      pages: [minimalPage("סוכנות שיווק")],
      siteKind: "service",
      locale: "he",
      profile,
    });
    const texts = phrases.map((p) => p.text);
    const seoCount = texts.filter((t) => /קידום|seo/i.test(t)).length;
    assert.ok(seoCount <= 1, `expected at most one SEO phrase, got ${texts.join(" | ")}`);
    assert.ok(texts.some((t) => /גוגל|בניית|אתר/i.test(t)), texts.join(" | "));
  });

  it("keeps distinct head-massage variants", () => {
    const phrases = buildVisibilityPhrases({
      pages: [minimalPage("SOV BEAUTY SPA")],
      siteKind: "service",
      locale: "he",
      profile: spaProfile(["עיסוי ראש יפני", "עיסוי ראש עם מים", "טיפולי פנים"]),
    });
    const texts = phrases.map((p) => p.text);
    assert.ok(texts.some((t) => /עיסוי ראש יפני/.test(t)), texts.join(" | "));
    assert.ok(texts.some((t) => /עיסוי ראש עם מים/.test(t)), texts.join(" | "));
  });
});

describe("buildVisibilityPhrases local mover", () => {
  it("suggests core, commercial, and specific local phrases without domain rules", () => {
    const phrases = buildVisibilityPhrases({
      pages: [minimalPage("הובלות בירושלים מקצועיות")],
      siteKind: "service",
      locale: "he",
      profile: jerusalemMoverProfile(),
    });
    assert.ok(phrases.length >= 2 && phrases.length <= 3);
    assert.match(phrases[0]!.text, /הובל(ות|ת)/);
    assert.match(phrases[0]!.text, /ירושלים/);
    for (const p of phrases) {
      assert.match(p.text, /הובל(ות|ת)/);
      assert.match(p.text, /ירושלים/);
    }
    assert.ok(!phrases.some((p) => /מומלצות|חברות/i.test(p.text)));
    assert.ok(!phrases.some((p) => /\b20\d{2}\b/.test(p.text)));
  });

  it("rejects slogan fragments even when a city is attached", () => {
    const phrases = buildVisibilityPhrases({
      pages: [minimalPage("הובלות בירושלים")],
      siteKind: "service",
      locale: "he",
      profile: {
        ...jerusalemMoverProfile(),
        offerings: ["הובלות", "מעבר קל", "מהיר", "הובלת דירות", "הובלת משרדים"],
      },
    });
    const texts = phrases.map((p) => p.text);
    assert.ok(texts.some((t) => t === "הובלות בירושלים"), texts.join(" | "));
    assert.ok(texts.some((t) => /הובלת דירות בירושלים/.test(t)), texts.join(" | "));
    assert.ok(!texts.some((t) => /מהיר|מעבר קל/.test(t)), texts.join(" | "));
  });
});