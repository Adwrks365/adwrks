import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildVisibilityPhrases } from "./build-visibility-phrases";
import type { BusinessProfile } from "@/lib/business-visibility/types";
import type { AnalyzablePage } from "./findings";
import { discoveryQueryIncludesBrand } from "@/lib/business-visibility/mention-aliases";

function profile(partial: Partial<BusinessProfile> & Pick<BusinessProfile, "businessName" | "domain" | "offerings" | "businessModel">): BusinessProfile {
  return {
    homeUrl: `https://${partial.domain}/`,
    audience: null,
    siteLanguages: ["he"],
    serviceAreas: partial.serviceAreas ?? [],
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
    ...partial,
  };
}

function home(h1: string, domain: string): AnalyzablePage {
  return {
    url: `https://${domain}/`,
    label: "Home",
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
      visibleTextLength: 200,
    },
    headerRobots: "",
    truncated: false,
    readable: true,
    isEntry: true,
  };
}

const CASES: { id: string; profile: BusinessProfile }[] = [
  {
    id: "sov-spa",
    profile: profile({
      businessName: "S.O.V Beauty Spa",
      domain: "sov-spa.co.il",
      businessModel: "local",
      offerings: ["עיסוי ראש יפני", "ספא ראש יפני", "טיפולי פנים"],
      serviceAreas: ["רמת גן"],
    }),
  },
  {
    id: "express-hovalot",
    profile: profile({
      businessName: "אקספרס הובלות",
      domain: "express-hovalot.co.il",
      businessModel: "local",
      offerings: ["הובלות דירה", "הובלות קטנות"],
      serviceAreas: ["ירושלים"],
    }),
  },
  {
    id: "adwrks",
    profile: profile({
      businessName: "Adwrks",
      domain: "adwrks.co.il",
      businessModel: "services",
      offerings: ["קידום אתרים", "שיווק בגוגל"],
      serviceAreas: [],
    }),
  },
  {
    id: "store",
    profile: profile({
      businessName: "חנות דמו",
      domain: "demo-store.co.il",
      businessModel: "store",
      offerings: ["אוזניות אלחוטיות"],
      serviceAreas: [],
    }),
  },
  {
    id: "local-clinic",
    profile: profile({
      businessName: "מרפאת שיניים לדוגמה",
      domain: "demo-dentist.co.il",
      businessModel: "local",
      offerings: ["הלבנת שיניים", "יישור שיניים"],
      serviceAreas: ["חיפה"],
    }),
  },
  {
    id: "saas",
    profile: profile({
      businessName: "Demo SaaS",
      domain: "demo-saas.io",
      businessModel: "saas",
      offerings: ["CRM", "project management"],
      serviceAreas: [],
      targetMarket: {
        countryCode: "US",
        countryLabel: "United States",
        searchLanguage: "en",
        label: "United States",
      },
    }),
  },
];

describe("profile phrase regression", () => {
  for (const { id, profile: p } of CASES) {
    it(`${id}: three discovery phrases without brand or domain`, () => {
      const locale = p.targetMarket.countryCode === "US" ? "en" : "he";
      const phrases = buildVisibilityPhrases({
        pages: [home(p.businessName ?? id, p.domain)],
        siteKind: p.businessModel === "store" ? "store" : "service",
        locale,
        profile: p,
      });
      assert.ok(phrases.length >= 1, id);
      for (const row of phrases) {
        assert.ok(
          !discoveryQueryIncludesBrand(row.text, p.businessName, p.domain),
          `${id}: ${row.text}`,
        );
      }
    });
  }
});