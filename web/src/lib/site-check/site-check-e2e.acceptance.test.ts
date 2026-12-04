import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { discoveryQueryIncludesBrand } from "@/lib/business-visibility/mention-aliases";
import { normalizeBrandComparable } from "@/lib/business-visibility/brand-identity";
import { mergeStep2ProfilePatch } from "./visibility-step2-profile";
import { isSemanticallyRedundantPhrase } from "./core-phrase-variations";
import { resolveStep2SearchSelection } from "./visibility-step2-search";
import { runSiteCheck } from "./run-scan";

/**
 * Full scan path (same core as POST /api/site-check → runSiteCheck).
 * Opt-in: LIVE_SITE_E2E=1 (HTTP fetch, no visibility/paid APIs).
 */
const LIVE = process.env.LIVE_SITE_E2E === "1";

const PRICING = /מחירון|₪|ש[\"״']?ח\s*\d/i;

async function scanSite(url: string) {
  const started = Date.now();
  const report = await runSiteCheck(url, "he");
  assert.equal(report.ok, true, `scan failed: ${!report.ok ? report.reason : url}`);
  return { report, ms: Date.now() - started };
}

const e2eDescribe = LIVE ? describe : describe.skip;

e2eDescribe("site-check E2E acceptance (full scan)", () => {
  it("ADWRKS: nationwide services, Israel area, Hebrew phrases without pricing dupes", async () => {
    const { report, ms } = await scanSite("https://adwrks.co.il/");
    assert.ok(ms < 90_000, `scan too slow: ${ms}ms`);
    const p = report.businessProfile!;
    assert.equal(p.businessModel, "services");
    assert.ok(p.serviceAreas.some((a) => /ישראל/i.test(a)));
    assert.ok(!p.serviceAreas.includes("כרמיאל"));
    assert.ok(p.offerings.length >= 2);
    assert.ok(p.offerings.every((o) => !PRICING.test(o)));
    const heOfferings = p.offerings.filter((o) => /[\u0590-\u05FF]/.test(o));
    assert.ok(heOfferings.length >= 2);
    const phrases = report.suggestedSearchPhrases.map((r) => r.text);
    assert.ok(phrases.length >= 2);
    const keys = new Set(phrases.map((t) => t.toLowerCase()));
    assert.equal(keys.size, phrases.length, "duplicate phrases");
    for (let i = 0; i < phrases.length; i += 1) {
      for (let j = i + 1; j < phrases.length; j += 1) {
        assert.ok(
          !isSemanticallyRedundantPhrase(phrases[i]!, [phrases[j]!]) &&
            !isSemanticallyRedundantPhrase(phrases[j]!, [phrases[i]!]),
          `semantic duplicate phrases: ${phrases[i]} | ${phrases[j]}`,
        );
      }
    }
    for (const text of phrases) {
      assert.ok(!PRICING.test(text));
      assert.ok(!/ירושלים|כרמיאל/.test(text));
      assert.ok(!discoveryQueryIncludesBrand(text, p.businessName, p.domain));
    }
    assert.ok(phrases.some((t) => /קידום|SEO|בניית אתר/i.test(t)));
  });

  it("SOV: brand, Ramat Gan, services and phrases incl. head massage variants", async () => {
    const { report, ms } = await scanSite("https://sov-spa.co.il/");
    assert.ok(ms < 90_000, `scan too slow: ${ms}ms`);
    const p = report.businessProfile!;
    assert.equal(p.businessModel, "local");
    assert.match(normalizeBrandComparable(p.businessName ?? ""), /SOV.*Beauty Spa/i);
    assert.ok(p.serviceAreas.some((a) => a.includes("רמת גן")));
    assert.ok(p.offerings.length >= 2);
    const joinedOffer = p.offerings.join(" ");
    assert.match(joinedOffer, /עיסוי ראש יפני/);
    assert.match(joinedOffer, /מים/);
    const phrases = report.suggestedSearchPhrases.map((r) => r.text);
    assert.ok(phrases.length >= 2);
    assert.ok(phrases.some((t) => /עיסוי ראש יפני/.test(t)));
    assert.ok(
      phrases.some((t) => /עיסוי ראש עם מים/.test(t)) || phrases.some((t) => /מים/.test(t)),
      `phrases=${phrases.join(" | ")}`,
    );
    for (const text of phrases) {
      assert.ok(!discoveryQueryIncludesBrand(text, p.businessName, p.domain));
    }
  });

  it("step 2 profile patch and search location guardrails", () => {
    const base = {
      businessName: "Test",
      domain: "example.test",
      homeUrl: "https://example.test/",
      businessModel: "services" as const,
      offerings: ["א"],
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
      confidence: "medium" as const,
      evidence: [],
    };
    const merged = mergeStep2ProfilePatch(base, {
      businessName: "Test Co",
      businessModel: "local",
      offerings: ["קידום אתרים", "SEO"],
      serviceAreas: ["ירושלים"],
      targetMarket: base.targetMarket,
    });
    assert.equal(merged.businessModel, "local");
    assert.deepEqual(merged.offerings, ["קידום אתרים", "SEO"]);

    const badCustom = resolveStep2SearchSelection({
      mode: "other",
      locale: "he",
      searchPick: "country",
      customSettlement: "כפר טרשיה לא קיימת",
    });
    assert.equal(badCustom.blocked, true);
    assert.equal(badCustom.unsupportedCustom, true);

    const validCity = resolveStep2SearchSelection({
      mode: "other",
      locale: "he",
      searchPick: "country",
      customSettlement: "רמת גן",
    });
    assert.equal(validCity.blocked, false);
    assert.equal(validCity.unsupportedCustom, false);
    assert.equal(validCity.selection.granularity, "city");
    assert.equal(validCity.selection.granularity === "city" ? validCity.selection.locationCode : 0, 1007897);
  });
});