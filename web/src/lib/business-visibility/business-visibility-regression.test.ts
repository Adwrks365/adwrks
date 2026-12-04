import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildAiQueries } from "./build-ai-queries";
import { discoveryQueryIncludesBrand } from "./mention-aliases";
import type { BusinessProfile } from "./types";

function baseProfile(partial: Partial<BusinessProfile> & Pick<BusinessProfile, "businessName" | "domain" | "offerings" | "businessModel">): BusinessProfile {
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

const SCENARIOS: { id: string; locale: "he" | "en"; phrases: string[]; profile: BusinessProfile }[] = [
  {
    id: "sov-spa",
    locale: "he",
    phrases: ["עיסוי ראש יפני ברמת גן", "ספא ראש יפני ברמת גן", "טיפולי פנים ברמת גן"],
    profile: baseProfile({
      businessName: "S.O.V Beauty Spa",
      domain: "sov-spa.co.il",
      businessModel: "local",
      offerings: ["עיסוי ראש יפני", "ספא ראש יפני", "טיפולי פנים"],
      serviceAreas: ["רמת גן"],
    }),
  },
  {
    id: "express-hovalot",
    locale: "he",
    phrases: ["הובלות קטנות בירושלים", "הובלות דירה בירושלים"],
    profile: baseProfile({
      businessName: "אקספרס הובלות לדירות",
      domain: "express-hovalot.co.il",
      businessModel: "local",
      offerings: ["הובלות דירה", "הובלות קטנות"],
      serviceAreas: ["ירושלים"],
    }),
  },
  {
    id: "adwrks",
    locale: "he",
    phrases: ["קידום אתרים", "שיווק דיגיטלי"],
    profile: baseProfile({
      businessName: "Adwrks",
      domain: "adwrks.co.il",
      businessModel: "services",
      offerings: ["קידום אתרים", "שיווק בגוגל"],
      serviceAreas: [],
    }),
  },
  {
    id: "store",
    locale: "he",
    phrases: ["אוזניות אלחוטיות", "מחיר אוזניות"],
    profile: baseProfile({
      businessName: "חנות דמו",
      domain: "demo-store.co.il",
      businessModel: "store",
      offerings: ["אוזניות אלחוטיות", "רמקולים"],
      serviceAreas: [],
    }),
  },
  {
    id: "saas",
    locale: "en",
    phrases: ["CRM software", "project management tool"],
    profile: baseProfile({
      businessName: "Demo SaaS",
      domain: "demo-saas.io",
      businessModel: "saas",
      offerings: ["CRM", "project management"],
      serviceAreas: [],
      targetMarket: { countryCode: "US", countryLabel: "United States", searchLanguage: "en", label: "United States" },
    }),
  },
];

describe("business visibility AI regression (mock-safe)", () => {
  for (const scenario of SCENARIOS) {
    it(`${scenario.id} (${scenario.locale}) builds discovery without brand leak`, () => {
      const queries = buildAiQueries(scenario.profile, scenario.locale, scenario.phrases);
      const discovery = queries.filter((q) => q.kind !== "brand_recognition");
      assert.ok(discovery.length >= 1, queries.map((q) => q.query).join(" | "));
      for (const q of discovery) {
        assert.ok(
          !discoveryQueryIncludesBrand(q.query, scenario.profile.businessName, scenario.profile.domain),
          q.query,
        );
      }
      const brand = queries.find((q) => q.kind === "brand_recognition");
      assert.ok(brand);
      assert.ok(brand.query.includes(scenario.profile.businessName?.split(/\s/)[0] ?? scenario.profile.domain));
    });
  }
});