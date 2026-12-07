import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { isServiceCandidate, navServiceCandidates, structuredServiceNames } from "./service-candidates";
import { serviceClausesFromSummary } from "./offerings-from-site";
import { cleanServicePhrases, servicesForDisplay } from "./service-phrases";

function homeWithNav(homeUrl: string, links: [string, string][]): AnalyzablePage {
  const html = `<html><body><nav>${links.map(([p, t]) => `<a href="${homeUrl}${p}">${t}</a>`).join("")}</nav><h1>x</h1></body></html>`;
  return {
    url: homeUrl,
    label: "home",
    role: "home",
    parsed: parsePageHtml(html, homeUrl),
    headerRobots: "",
    truncated: false,
    readable: true,
    isEntry: true,
  } as AnalyzablePage;
}

function servicesFrom(home: AnalyzablePage, businessName: string, domain: string): string[] {
  return servicesForDisplay(
    cleanServicePhrases({ offerings: navServiceCandidates(home), businessName, domain, serviceAreas: [] }),
  );
}

describe("isServiceCandidate", () => {
  it("rejects article titles, years, questions and menu labels", () => {
    for (const t of [
      "מחירי הובלות 2025",
      "איך לבחור חברת הובלות",
      "10 טיפים לאריזה",
      "כמה עולה הובלה?",
      "צור קשר",
      "Blog",
      "Pricing",
      "How to choose a CRM",
    ]) {
      assert.equal(isServiceCandidate(t), false, t);
    }
    for (const t of ["הובלות משרדים", "נעלי ריצה", "Email marketing automation", "תיקון מזגנים", "מעבר דירה"]) {
      assert.equal(isServiceCandidate(t), true, t);
    }
    for (const t of ["מעבר קל", "מהיר", "שירות מהיר", "איכות ללא פשרות", "בחינם", "מומלצים", "כל מוצרי הפנאי"]) {
      assert.equal(isServiceCandidate(t), false, t);
    }
  });

  it("does not turn a menu slogan into services", () => {
    const out = cleanServicePhrases({
      offerings: ["הובלות בירושלים: מעבר קל, שירות מהיר", "הובלת מוצרי חשמל"],
      businessName: "אקספרס הובלות",
      domain: "example.co.il",
      serviceAreas: ["ירושלים"],
      locale: "he",
    });
    assert.deepEqual(out, ["הובלות", "הובלת מוצרי חשמל"]);
  });

  it("reads core services from the site's own offer sentence", () => {
    const clauses = serviceClausesFromSummary(
      "מחפשים חברת הובלות בירושלים? העסק מציע הובלת דירות ומשרדים, שירותי אריזה ואחסון בירושלים והסביבה.",
    );
    assert.deepEqual(clauses, ["הובלת דירות", "הובלת משרדים", "שירותי אריזה", "שירותי אחסון"]);
  });
});

describe("service extraction by business type", () => {
  it("moving company: services only, no article / city / brand noise", () => {
    const home = homeWithNav("https://express.example/", [
      ["about/", "אודות"],
      ["apartments/", "הובלת דירות"],
      ["offices/", "הובלות משרדים"],
      ["small/", "הובלות קטנות"],
      ["storage/", "אריזה ואחסון"],
      ["tel-aviv/", "הובלות בתל אביב"],
      ["blog/prices-2025/", "מחירי הובלות 2025"],
      ["express/", "אקספרס הובלות"],
      ["contact/", "צור קשר"],
    ]);
    assert.deepEqual(servicesFrom(home, "אקספרס הובלות", "express.example"), [
      "הובלת דירות",
      "הובלות משרדים",
      "הובלות קטנות",
      "אריזה ואחסון",
    ]);
  });

  it("online store: categories, not cart / sale / brands", () => {
    const home = homeWithNav("https://shop.example/", [
      ["c/running/", "נעלי ריצה"],
      ["c/women/", "ביגוד נשים"],
      ["c/kids/", "ביגוד ילדים"],
      ["sale/", "מבצעים"],
      ["brands/", "מותגים"],
      ["cart/", "עגלת קניות"],
    ]);
    assert.deepEqual(servicesFrom(home, "Shop", "shop.example"), ["נעלי ריצה", "ביגוד נשים", "ביגוד ילדים"]);
  });

  it("software company: product areas, not pricing / docs / login", () => {
    const home = homeWithNav("https://acme.example/", [
      ["product/crm/", "CRM"],
      ["product/email/", "Email marketing"],
      ["product/helpdesk/", "Help desk software"],
      ["pricing/", "Pricing"],
      ["docs/", "Docs"],
      ["login/", "Log in"],
      ["blog/", "Acme blog"],
    ]);
    assert.deepEqual(servicesFrom(home, "Acme", "acme.example"), ["CRM", "Email marketing", "Help desk software"]);
  });

  it("local business: services from structured data", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "LocalBusiness",
      name: "Cool Air",
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "התקנת מזגנים" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "תיקון מזגנים" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "מבצע קיץ 2025" } },
        ],
      },
    })}</script>`;
    assert.deepEqual(structuredServiceNames([html]), ["התקנת מזגנים", "תיקון מזגנים"]);
  });

  it("drops a one-word category when specific services are listed", () => {
    assert.deepEqual(servicesForDisplay(["הובלות", "הובלות קטנות", "הובלת דירה"]), ["הובלות קטנות", "הובלת דירה"]);
    assert.deepEqual(servicesForDisplay(["הובלות"]), ["הובלות"]);
  });
});
