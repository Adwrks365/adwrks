import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { inferBusinessProfile } from "@/lib/business-visibility/infer-profile";
import { buildVisibilityPhrases } from "@/lib/site-check/build-visibility-phrases";
import type { BusinessProfile } from "@/lib/business-visibility/types";
import type { RegressionSiteFixture } from "./visibility-regression-html";

export function analyzableFromFixture(fixture: RegressionSiteFixture): {
  homeUrl: string;
  pages: AnalyzablePage[];
  pageHtml: Map<string, string>;
} {
  const homeUrl = `https://${fixture.domain}/`;
  const pageHtml = new Map<string, string>();
  const pages: AnalyzablePage[] = fixture.pages.map((p) => {
    const url = p.path === "/" ? homeUrl : `${homeUrl}${p.path.replace(/^\//, "")}`;
    pageHtml.set(url, p.html);
    return {
      url,
      label: p.label,
      role: p.role,
      parsed: parsePageHtml(p.html, url),
      headerRobots: "",
      truncated: false,
      readable: true,
      isEntry: p.role === "home",
      intent: p.service ? { service: true, contact: false, pricing: false } : undefined,
    } satisfies AnalyzablePage;
  });
  return { homeUrl, pages, pageHtml };
}

export function profileFromFixture(fixture: RegressionSiteFixture): BusinessProfile {
  const { homeUrl, pages, pageHtml } = analyzableFromFixture(fixture);
  return inferBusinessProfile({
    locale: fixture.locale,
    siteKind: fixture.siteKind,
    domain: fixture.domain,
    homeUrl,
    pages,
    pageHtml,
  });
}

export function phrasesFromFixture(fixture: RegressionSiteFixture) {
  const { homeUrl, pages, pageHtml } = analyzableFromFixture(fixture);
  const profile = inferBusinessProfile({
    locale: fixture.locale,
    siteKind: fixture.siteKind,
    domain: fixture.domain,
    homeUrl,
    pages,
    pageHtml,
  });
  return buildVisibilityPhrases({
    pages,
    siteKind: fixture.siteKind,
    locale: fixture.locale,
    profile,
  });
}