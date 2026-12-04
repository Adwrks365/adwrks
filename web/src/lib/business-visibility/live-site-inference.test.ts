import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import { fetchPublicHtml } from "@/lib/site-check/fetch-page";
import { inferBusinessProfile } from "./infer-profile";
import { buildVisibilityPhrases } from "@/lib/site-check/build-visibility-phrases";
import { normalizeBrandComparable } from "./brand-identity";

const LIVE = process.env.LIVE_SITE_HTML === "1";

type LiveCase = {
  id: string;
  domain: string;
  locale: "he" | "en";
  siteKind: "service" | "store";
  expectModel?: string;
  forbidCityInPhrases?: RegExp;
  requireOffering?: RegExp;
  requireName?: RegExp;
};

const CASES: LiveCase[] = [
  {
    id: "adwrks",
    domain: "adwrks.co.il",
    locale: "he",
    siteKind: "service",
    expectModel: "services",
    forbidCityInPhrases: /ירושלים|כרמיאל/,
    requireOffering: /קידום|שיווק|גוגל|SEO|פרסום/i,
  },
  {
    id: "sov-spa",
    domain: "sov-spa.co.il",
    locale: "he",
    siteKind: "service",
    expectModel: "local",
    requireName: /SOV|Beauty Spa/i,
    requireOffering: /עיסוי|ספא|פנים/i,
  },
  {
    id: "express-hovalot",
    domain: "express-hovalot.co.il",
    locale: "he",
    siteKind: "service",
    expectModel: "local",
    requireOffering: /הובל/,
  },
];

async function profileFromLive(domain: string, locale: "he" | "en", siteKind: "service" | "store") {
  const homeUrl = `https://${domain}/`;
  const fetched = await fetchPublicHtml(homeUrl, { timeoutMs: 20_000, retries: 1 });
  assert.equal(fetched.ok, true, `${domain} fetch`);
  const parsed = parsePageHtml(fetched.html, fetched.url);
  const page = {
    url: fetched.url,
    label: "home",
    role: "home" as const,
    parsed,
    headerRobots: "",
    truncated: false,
    readable: true,
    isEntry: true,
  };
  const pageHtml = new Map([[fetched.url, fetched.html]]);
  const profile = inferBusinessProfile({
    locale,
    siteKind,
    domain,
    homeUrl,
    pages: [page],
    pageHtml,
  });
  const phrases = buildVisibilityPhrases({
    pages: [page],
    siteKind,
    locale,
    profile,
  });
  return { profile, phrases, fetched };
}

const liveDescribe = LIVE ? describe : describe.skip;

liveDescribe("live site HTML inference", () => {
  for (const c of CASES) {
    it(`${c.id}: scope, offerings, phrases (HTTP only)`, async () => {
      const { profile, phrases } = await profileFromLive(c.domain, c.locale, c.siteKind);
      if (c.expectModel) assert.equal(profile.businessModel, c.expectModel, c.id);
      if (c.requireName && profile.businessName) {
        assert.match(normalizeBrandComparable(profile.businessName), c.requireName);
      }
      if (c.requireOffering) {
        assert.ok(
          profile.offerings.some((o) => c.requireOffering!.test(o)) || phrases.some((p) => c.requireOffering!.test(p.text)),
          `${c.id} offerings=${profile.offerings.join(" | ")} phrases=${phrases.map((p) => p.text).join(" | ")}`,
        );
      }
      if (c.forbidCityInPhrases) {
        for (const p of phrases) {
          assert.ok(!c.forbidCityInPhrases.test(p.text), p.text);
        }
      }
      assert.ok(phrases.length <= 3);
      assert.ok(phrases.every((p) => p.text.trim().length > 0));
    });
  }
});