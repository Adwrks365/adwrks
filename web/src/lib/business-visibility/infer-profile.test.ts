import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { inferBusinessProfile } from "./infer-profile";
import { inferBusinessNameFromSite } from "./business-name-inference";

const SOV_HOME_HTML = `<!DOCTYPE html><html lang="he"><head>
<title>עיסוי ראש יפני ברמת גן | S.O.V Beauty Spa</title>
<meta property="og:site_name" content="S.O.V Beauty Spa" />
<script type="application/ld+json">{"@context":"https://schema.org","@type":"BeautySalon","name":"S.O.V Beauty Spa","address":{"@type":"PostalAddress","addressLocality":"רמת גן","addressCountry":"IL"},"makesOffer":[{"@type":"Offer","itemOffered":{"@type":"Service","name":"עיסוי ראש יפני"}},{"@type":"Offer","itemOffered":{"@type":"Service","name":"טיפולי פנים"}}]}</script>
</head><body>
<header><img src="/logo.png" alt="S.O.V Beauty Spa logo" /></header>
<h1>עיסוי ראש יפני ברמת גן</h1>
<h2>טיפולי פנים</h2>
<footer>© S.O.V Beauty Spa 2024 · רמת גן</footer>
</body></html>`;

function homePage(html: string, url: string): AnalyzablePage {
  return {
    url,
    label: "בית",
    role: "home",
    parsed: parsePageHtml(html, url),
    headerRobots: "",
    truncated: false,
    readable: true,
    isEntry: true,
    intent: { service: true, contact: false, pricing: false },
  };
}

describe("inferBusinessProfile SOV SPA", () => {
  it("uses brand from schema/meta, not the service H1/title", () => {
    const homeUrl = "https://sov-spa.co.il/";
    const page = homePage(SOV_HOME_HTML, homeUrl);
    const pageHtml = new Map([[homeUrl, SOV_HOME_HTML]]);
    const profile = inferBusinessProfile({
      locale: "he",
      siteKind: "service",
      domain: "sov-spa.co.il",
      homeUrl,
      pages: [page],
      pageHtml,
    });
    assert.match(profile.businessName ?? "", /S\.?O\.?V/i);
    assert.ok(!/עיסוי ראש יפני/.test(profile.businessName ?? ""));
    assert.ok(profile.serviceAreas.some((a) => a.includes("רמת גן")));
    assert.ok(profile.offerings.some((o) => /עיסוי|ספא|פנים/i.test(o)));
  });
});

describe("inferBusinessNameFromSite", () => {
  it("ignores single-segment SEO title", () => {
    const page = homePage(
      `<html><head><title>עיסוי ראש יפני ברמת גן</title></head><body><h1>עיסוי ראש יפני ברמת גן</h1></body></html>`,
      "https://example.test/",
    );
    const r = inferBusinessNameFromSite({ pages: [page], jsonLdName: null });
    assert.equal(r.name, null);
  });
});