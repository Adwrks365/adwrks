import { randomUUID } from "node:crypto";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { runVisibilityCheck } from "@/lib/search-visibility/run-visibility-check";
import type { SiteCheckReport } from "@/lib/site-check/types";
import { businessAiProviderMode } from "./ai-provider-mode";
import { buildAiQueries } from "./build-ai-queries";
import { discoverPublicProfiles } from "./discover-profiles";
import { formatBusinessVisibilityLead } from "./format-lead";
import { analyzeRichResults } from "./rich-results";
import { mockAiAnswers } from "./mock-ai-provider";
import { runModelAnswers } from "./run-model-answer";
import {
  buildOpportunities,
  buildRecommendations,
  countableDiscoveryRows,
  detectNameConfusion,
  summarizeAiBrand,
  summarizeAiDiscovery,
} from "./summarize";
import { organicHeadline } from "./report-summary";
import { cleanBusinessName } from "./clean-business-name";
import { logAndStripProviderTraces } from "@/lib/search-visibility/provider-trace-log";
import { buildOrganicSamplingNote, logSerpProviderDiagnostics } from "@/lib/search-visibility/serp-sampling-disclosure";
import { domainAuthorityTransientFailure, fetchDomainAuthority } from "./domain-authority";
import { mockPublicProfileSearch } from "./mock-public-search";
import {
  mergeProfileFindings,
  searchPublicProfiles,
  type ProfilePresenceCounts,
  type PublicProfileSearchResult,
} from "./search-public-profiles";
import { signVisibilityLeadContext } from "./lead-context-token";
import { buildReportEmailSnapshot, signReportEmail } from "./report-email-snapshot";
import { visibilityDemoAllowed } from "./visibility-demo-env";
import type { BusinessProfile, BusinessVisibilityLocale, BusinessVisibilityReport } from "./types";
import { applyMarketOverride } from "./infer-profile";
import { buildGoogleVisibilityQueries } from "./build-google-queries";
import type { VisibilityUsageSummary } from "./types";
import {
  resolveProviderSearchLocation,
  type SearchLocationSelection,
} from "@/lib/search-visibility/provider-search-location";

/** Only suggest strengthening listings when public search fully succeeded and sample found no verified presence. */
export function shouldSuggestStrengthenPublicListings(input: {
  publicSearch: Pick<
    PublicProfileSearchResult,
    "searchRan" | "partial" | "queriesSucceeded" | "queriesTotal" | "failedQueries"
  >;
  counts: ProfilePresenceCounts;
}): boolean {
  if (!input.publicSearch.searchRan || input.publicSearch.partial) return false;
  if (input.publicSearch.failedQueries.length > 0) return false;
  if (input.publicSearch.queriesSucceeded !== input.publicSearch.queriesTotal) return false;
  if (input.counts.possibleMatches > 0) return false;
  const verifiedPublicPresence = input.counts.verifiedPublicMentions + input.counts.externalWebMentions;
  return verifiedPublicPresence === 0;
}

export async function runBusinessVisibilitySuite(input: {
  locale: BusinessVisibilityLocale;
  profile: BusinessProfile;
  siteReport: SiteCheckReport;
  pages: readonly AnalyzablePage[];
  pageHtml: Map<string, string>;
  marketOverride?: { countryCode: string; countryLabel: string };
  googleQueries?: string[];
  searchLocation?: SearchLocationSelection;
  visibilityUsage?: VisibilityUsageSummary | null;
}): Promise<BusinessVisibilityReport> {
  const marketProfile = input.marketOverride
    ? applyMarketOverride(input.profile, input.marketOverride.countryCode, input.marketOverride.countryLabel)
    : input.profile;
  const profile = { ...marketProfile, businessName: cleanBusinessName(marketProfile.businessName) };

  const queries = buildAiQueries(profile, input.locale, input.googleQueries);
  const aiMode = businessAiProviderMode();
  const allowDemo = visibilityDemoAllowed();
  const isAiDemo = aiMode === "mock" && allowDemo;
  const googleQueries =
    input.googleQueries?.filter(Boolean).slice(0, 3) ??
    buildGoogleVisibilityQueries(profile, input.siteReport, input.locale);

  const checkId = randomUUID();
  const searchLocation = input.searchLocation ?? { granularity: "country" };
  const providerSearchLoc = resolveProviderSearchLocation({
    countryCode: profile.targetMarket.countryCode,
    locale: input.locale,
    searchLocation,
  });
  const publicSearchLocationCode = providerSearchLoc.locationCode;

  const runAi = async (): Promise<{ rows: BusinessVisibilityReport["aiQueries"]; failed: boolean }> => {
    try {
      const rows = isAiDemo
        ? await mockAiAnswers(profile.domain, queries)
        : aiMode === "live"
          ? await runModelAnswers({
              domain: profile.domain,
              businessName: profile.businessName,
              queries,
              locale: input.locale,
              profile,
              searchLocation,
            })
          : queries.map((q) => ({
              id: q.id,
              kind: q.kind,
              query: q.query,
              provider: "openai" as const,
              checkedAt: new Date().toISOString(),
              verdict: "unverified" as const,
              businessMentioned: null,
              officialSiteCited: null,
              summary: input.locale === "en" ? "AI check is not configured in this environment." : "בדיקת AI לא מוגדרת בסביבה זו.",
              citations: [],
            }));
      return { rows, failed: false };
    } catch {
      return {
        failed: true,
        rows: queries.map((q) => ({
          id: q.id,
          kind: q.kind,
          query: q.query,
          provider: "openai" as const,
          checkedAt: new Date().toISOString(),
          verdict: "unverified" as const,
          businessMentioned: null,
          officialSiteCited: null,
          summary: input.locale === "en" ? "No result from provider." : "לא התקבלה תוצאה מהספק.",
          citations: [],
          rawError: "provider_error",
        })),
      };
    }
  };

  const runGoogle = async (): Promise<{ report: Awaited<ReturnType<typeof runVisibilityCheck>>; failed: boolean }> => {
    if (googleQueries.length === 0) return { report: null, failed: false };
    try {
      const report = await runVisibilityCheck({
        locale: input.locale,
        domain: profile.domain,
        homeUrl: input.siteReport.homeUrl,
        siteKind: input.siteReport.siteKind,
        queries: googleQueries,
        country: profile.targetMarket.countryCode,
        language: profile.targetMarket.searchLanguage,
        device: "mobile",
        partialScan: input.siteReport.partialScan,
        demoScenario: process.env.SEARCH_VISIBILITY_DEMO_SCENARIO,
        searchLocation,
      });
      return { report, failed: false };
    } catch {
      return { report: null, failed: true };
    }
  };

  const fromSite = discoverPublicProfiles({
    locale: input.locale,
    domain: profile.domain,
    businessModel: profile.businessModel,
    pages: input.pages,
  });
  const siteLinkedProfileUrls = fromSite.map((p) => p.url).filter((u): u is string => Boolean(u));

  const runProfiles = async (): Promise<{ result: Awaited<ReturnType<typeof searchPublicProfiles>>; failed: boolean }> => {
    if (isAiDemo) {
      return { result: mockPublicProfileSearch(profile, input.locale), failed: false };
    }
    try {
      return {
        result: await searchPublicProfiles({
          locale: input.locale,
          profile,
          checkId,
          locationCode: publicSearchLocationCode,
          siteLinkedProfileUrls,
        }),
        failed: false,
      };
    } catch {
      return {
        failed: true,
        result: {
          enabled: false,
          searchRan: false,
          partial: false,
          queriesSucceeded: 0,
          queriesTotal: 2,
          failedQueries: [],
          note:
            input.locale === "en"
              ? "Public profile search failed — only on-site links were used."
              : "חיפוש פרופילים ציבורי נכשל — נעשה שימוש רק בקישורים מהאתר.",
          findings: [],
          possibleMatches: [],
          externalWebMentions: [],
        },
      };
    }
  };

  const runAuthority = async () => {
    try {
      return await fetchDomainAuthority({
        domain: profile.domain,
        locale: input.locale,
        useMock: isAiDemo,
        checkId,
      });
    } catch {
      return domainAuthorityTransientFailure(input.locale);
    }
  };

  const [ai, google, publicProfiles, domainAuthority] = await Promise.all([
    runAi(),
    runGoogle(),
    runProfiles(),
    runAuthority(),
  ]);
  const aiQueries = ai.rows;
  const googleSearch = google.report;
  const publicSearch = publicProfiles.result;
  const partial =
    input.siteReport.partialScan || ai.failed || google.failed || publicProfiles.failed || publicSearch.partial;

  const {
    profiles,
    possibleProfileMatches,
    externalWebMentions,
    note: profilesCoverageNote,
    counts: profilePresenceCounts,
  } = mergeProfileFindings(fromSite, publicSearch);
  const nameConfusionNote = detectNameConfusion({
    locale: input.locale,
    domain: profile.domain,
    aiQueries,
  });

  const richResults = analyzeRichResults({
    locale: input.locale,
    pages: input.pages,
    pageHtml: input.pageHtml,
    businessModel: profile.businessModel,
  });

  const aiDiscovery = summarizeAiDiscovery(aiQueries, input.locale, {
    businessName: profile.businessName,
    domain: profile.domain,
  });
  const aiBrand = summarizeAiBrand(aiQueries, input.locale, profile);
  const discoveryRows = countableDiscoveryRows(aiQueries, { businessName: profile.businessName, domain: profile.domain });
  let recommendations = buildRecommendations({
    locale: input.locale,
    profile,
    google: googleSearch,
    rich: richResults,
    discoveryRows,
    scannedPages: input.pages,
  });
  if (
    recommendations.length < 3 &&
    domainAuthority?.available &&
    domainAuthority.referringDomains != null &&
    domainAuthority.referringDomains < 20
  ) {
    recommendations = [
      ...recommendations,
      {
        title:
          input.locale === "en" ? "Build referring-domain authority" : "לחזק סמכות דרך דומיינים מקשרים",
        priority: "medium" as const,
        saw:
          input.locale === "en"
            ? `This check found ${domainAuthority.referringDomains} referring domains linking to the site.`
            : `בבדיקה נמצאו ${domainAuthority.referringDomains} דומיינים מקשרים לאתר.`,
        action:
          input.locale === "en"
            ? "Plan ethical local and industry citations — directories, partners, and press — so trustworthy sites link back."
            : "כדאי לתכנן אזכורים וקישורים אתיים — אינדקסים מקומיים, שותפים ותקשורת — ממקורות אמינים.",
        where: "",
      },
    ];
  } else if (
    recommendations.length < 3 &&
    shouldSuggestStrengthenPublicListings({ publicSearch, counts: profilePresenceCounts })
  ) {
    recommendations = [
      ...recommendations,
      {
        title: input.locale === "en" ? "Strengthen public listings" : "לחזק נוכחות באינדקסים ציבוריים",
        priority: "medium" as const,
        saw:
          input.locale === "en"
            ? "No public index or article was verified for this business in the check."
            : "לא אומת אינדקס או אזכור ציבורי לעסק בבדיקה.",
        action:
          input.locale === "en"
            ? "Claim consistent profiles on maps, industry sites, and relevant local directories with matching name and address."
            : "לוודא פרופילים עקביים במפות, אתרי מקצוע ואינדקסים מקומיים עם שם וכתובת תואמים.",
        where: "",
      },
    ];
  }
  recommendations = recommendations.slice(0, 3);
  const opportunities = buildOpportunities({
    locale: input.locale,
    profile,
    ai: aiDiscovery,
    google: googleSearch,
    rich: richResults,
    discoveryRows,
  });
  const insight = {
    headline: organicHeadline({
      locale: input.locale,
      rows: googleSearch?.rows ?? null,
      locationLabel: googleSearch?.locationLabel,
    }),
    detail: aiDiscovery.headline,
  };

  const technicalPagesLine =
    input.locale === "en"
      ? `We checked ${input.siteReport.pagesScanned} pages on the site`
      : `בדקנו ${input.siteReport.pagesScanned} עמודים באתר`;

  const report: BusinessVisibilityReport = {
    ok: true,
    checkId,
    partial: partial || Boolean(googleSearch?.partial),
    isDemoData: allowDemo && (isAiDemo || Boolean(googleSearch?.isDemoData)),
    profile,
    aiDiscovery,
    aiBrand,
    aiQueries,
    googleSearch: googleSearch
      ? (() => {
          logSerpProviderDiagnostics(googleSearch, { checkId });
          const organicSamplingNote = buildOrganicSamplingNote(input.locale, googleSearch);
          const stripped = logAndStripProviderTraces(googleSearch, { checkId, scope: "business-visibility" });
          return { ...stripped, organicSamplingNote };
        })()
      : null,
    googlePhrasesChecked: googleQueries,
    visibilityUsage: input.visibilityUsage ?? null,
    profiles,
    possibleProfileMatches,
    externalWebMentions,
    profilePresenceCounts,
    profilesCoverageNote,
    publicProfileSearchCompleted: publicSearch.searchRan,
    publicProfileSearchPartial: publicSearch.partial,
    domainAuthority,
    nameConfusionNote,
    richResults,
    opportunities,
    primaryInsight: insight,
    recommendations,
    leadAppendix: "",
    leadContextToken: null,
    technicalPagesLine,
    emailSnapshot: null,
    emailToken: null,
  };

  report.leadAppendix = formatBusinessVisibilityLead(report);
  report.leadContextToken = signVisibilityLeadContext(report);
  report.emailSnapshot = buildReportEmailSnapshot(report, {
    healthScore: input.siteReport.auditScore?.score ?? null,
    locale: input.locale,
  });
  report.emailToken = signReportEmail(report.emailSnapshot);
  return report;
}