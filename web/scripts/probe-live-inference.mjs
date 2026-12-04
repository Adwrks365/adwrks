/** One-off / diagnostic — fetch public HTML and print inference (no paid APIs). */
import { parsePageHtml } from "../src/lib/site-check/parse-page.ts";
import { inferBusinessProfile } from "../src/lib/business-visibility/infer-profile.ts";
import { buildVisibilityPhrases } from "../src/lib/site-check/build-visibility-phrases.ts";

async function probe(domain, locale = "he", siteKind = "service") {
  const url = `https://${domain}/`;
  const res = await fetch(url, { headers: { "User-Agent": "AdwrksSiteCheck/1.0" } });
  const html = await res.text();
  const parsed = parsePageHtml(html, url);
  const page = {
    url,
    label: "home",
    role: "home",
    parsed,
    headerRobots: "",
    truncated: false,
    readable: true,
    isEntry: true,
  };
  const pageHtml = new Map([[url, html]]);
  const profile = inferBusinessProfile({
    locale,
    siteKind,
    domain,
    homeUrl: url,
    pages: [page],
    pageHtml,
  });
  const phrases = buildVisibilityPhrases({
    pages: [page],
    siteKind,
    locale,
    profile,
  });
  console.log(
    JSON.stringify(
      {
        domain,
        status: res.status,
        model: profile.businessModel,
        areas: profile.serviceAreas,
        physical: profile.physicalLocation,
        offerings: profile.offerings,
        name: profile.businessName,
        phrases: phrases.map((p) => p.text),
        title: parsed.title,
        h1: parsed.h1,
      },
      null,
      2,
    ),
  );
}

const domains = process.argv.slice(2);
if (domains.length === 0) {
  console.error("Usage: node scripts/probe-live-inference.mjs domain [domain...]");
  process.exit(1);
}
for (const d of domains) {
  await probe(d);
}