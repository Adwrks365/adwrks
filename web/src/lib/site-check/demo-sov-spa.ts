import type { SiteCheckLocale, SiteCheckReport } from "./types";
import { buildSiteCheckReport } from "./report";
import { siteCheckDemoScenario } from "./demo-express-hovalot";
import { analyzableFromFixture } from "./fixtures/visibility-regression-pages";
import { REGRESSION_SITE_FIXTURES } from "./fixtures/visibility-regression-html";
import { buildVisibilityPhrases } from "./build-visibility-phrases";
import { inferBusinessProfile } from "@/lib/business-visibility/infer-profile";

export const SOV_SPA_DEMO_HOST = "sov-spa.co.il";

const FIXTURE = REGRESSION_SITE_FIXTURES.find((f) => f.id === "sov-spa")!;

export function isSovSpaDemoUrl(url: string): boolean {
  try {
    const host = new URL(url.startsWith("http") ? url : `https://${url}`).hostname
      .replace(/^www\./i, "")
      .toLowerCase();
    return host === SOV_SPA_DEMO_HOST;
  } catch {
    return false;
  }
}

export function sovSpaDemoEnabledForUrl(url: string): boolean {
  return siteCheckDemoScenario() === "sov_spa" && isSovSpaDemoUrl(url);
}

export function buildSovSpaDemoReport(input: {
  locale: SiteCheckLocale;
  inputUrl: string;
  homeUrl: string;
}): SiteCheckReport {
  const homeUrl = input.homeUrl.endsWith("/") ? input.homeUrl : `${input.homeUrl}/`;
  const { pages, pageHtml } = analyzableFromFixture(FIXTURE);
  const businessProfile = inferBusinessProfile({
    locale: input.locale,
    siteKind: "service",
    domain: SOV_SPA_DEMO_HOST,
    homeUrl,
    pages,
    pageHtml,
  });
  const suggestedSearchPhrases = businessProfile
    ? buildVisibilityPhrases({
        pages,
        siteKind: "service",
        locale: input.locale,
        profile: businessProfile,
      })
    : [];

  return buildSiteCheckReport({
    locale: input.locale,
    inputUrl: input.inputUrl,
    homeIsRoot: true,
    homeUrl,
    pages: pages.map((p) => ({ url: p.url, label: p.label, role: p.role, status: "ok" as const })),
    failedUrls: [],
    thinCount: 0,
    nothingReadable: false,
    findings: [],
    businessInsights: [
      {
        headline:
          input.locale === "en"
            ? "Demo: S.O.V Beauty Spa — Ramat Gan (mock scan)"
            : "דמו: S.O.V Beauty Spa — רמת גן (סריקת mock)",
        detail: input.locale === "en" ? "Fixture based on production HTML shape" : "Fixture לפי מבנה האתר בפרודקשן",
        recommendedStep: input.locale === "en" ? "Confirm step-2 phrases" : "אשרו ביטויי שלב 2",
        why: input.locale === "en" ? "Demo data" : "נתוני דמה",
        pointFix: false,
      },
    ],
    siteKind: "service",
    pageTypeSummary: input.locale === "en" ? "Spa (demo)" : "ספא (דמו)",
    storeSnapshot: null,
    suggestedSearchPhrases,
    analyzable: pages,
    partialScan: false,
    contentPlanned: pages.length,
    contentScanned: pages.length,
    brokenLinksVerified: 0,
    linkProbesRun: 0,
    linksVerifiedOk: 0,
    imageProbesRun: 0,
    brokenImagesCount: 0,
    imageProbeStats: {
      imagesProbed: 0,
      pagesWithImages: 0,
      loadedOk: 0,
      broken: 0,
      unverified: 0,
    },
    durationMs: 80,
    businessProfile,
  });
}