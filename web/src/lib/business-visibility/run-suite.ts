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
  detectNameConfusion,
  primaryInsight,
  summarizeAiBrand,
  summarizeAiDiscovery,
} from "./summarize";
import { mergeProfileFindings, searchPublicProfiles } from "./search-public-profiles";
import { signVisibilityLeadContext } from "./lead-context-token";
import { visibilityDemoAllowed } from "./visibility-demo-env";
import type { BusinessProfile, BusinessVisibilityLocale, BusinessVisibilityReport } from "./types";
import { applyMarketOverride } from "./infer-profile";
import { buildGoogleVisibilityQueries } from "./build-google-queries";
import type { VisibilityUsageSummary } from "./types";

export async function runBusinessVisibilitySuite(input: {
  locale: BusinessVisibilityLocale;
  profile: BusinessProfile;
  siteReport: SiteCheckReport;
  pages: readonly AnalyzablePage[];
  pageHtml: Map<string, string>;
  marketOverride?: { countryCode: string; countryLabel: string };
  googleQueries?: string[];
  visibilityUsage?: VisibilityUsageSummary | null;
}): Promise<BusinessVisibilityReport> {
  const profile = input.marketOverride
    ? applyMarketOverride(input.profile, input.marketOverride.countryCode, input.marketOverride.countryLabel)
    : input.profile;

  const queries = buildAiQueries(profile, input.locale);
  const aiMode = businessAiProviderMode();
  let aiQueries = [];
  let isDemoData = false;

  if (aiMode === "mock" && visibilityDemoAllowed()) {
    isDemoData = true;
    aiQueries = mockAiAnswers(profile.domain, queries);
  } else if (aiMode === "live") {
    aiQueries = await runModelAnswers({
      domain: profile.domain,
      businessName: profile.businessName,
      queries,
    });
    isDemoData = false;
  } else {
    aiQueries = queries.map((q) => ({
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
  }

  const googleQueries =
    input.googleQueries?.filter(Boolean).slice(0, 3) ??
    buildGoogleVisibilityQueries(profile, input.siteReport, input.locale);

  let googleSearch = null;
  if (googleQueries.length > 0) {
    googleSearch = await runVisibilityCheck({
      locale: input.locale,
      domain: profile.domain,
      homeUrl: input.siteReport.homeUrl,
      siteKind: input.siteReport.siteKind,
      queries: googleQueries,
      country: profile.targetMarket.countryCode,
      language: profile.targetMarket.searchLanguage,
      device: "mobile",
      partialScan: input.siteReport.partialScan,
    });
    if (googleSearch?.isDemoData) isDemoData = true;
  }

  const fromSite = discoverPublicProfiles({
    locale: input.locale,
    domain: profile.domain,
    businessModel: profile.businessModel,
    pages: input.pages,
  });
  const publicSearch = await searchPublicProfiles({ locale: input.locale, profile });
  const { profiles, note: profilesCoverageNote } = mergeProfileFindings(fromSite, publicSearch);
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

  const aiDiscovery = summarizeAiDiscovery(aiQueries, input.locale);
  const aiBrand = summarizeAiBrand(aiQueries, input.locale);
  const opportunities = buildOpportunities({
    locale: input.locale,
    profile,
    ai: aiDiscovery,
    google: googleSearch,
    rich: richResults,
  });
  const recommendations = buildRecommendations(opportunities, input.locale);
  const insight = primaryInsight({ locale: input.locale, ai: aiDiscovery, opportunities, profiles });

  const technicalPagesLine =
    input.locale === "en"
      ? `We checked ${input.siteReport.pagesScanned} pages on the site`
      : `בדקנו ${input.siteReport.pagesScanned} עמודים באתר`;

  const report: BusinessVisibilityReport = {
    ok: true,
    checkId: randomUUID(),
    partial: input.siteReport.partialScan || Boolean(googleSearch?.partial),
    isDemoData,
    profile,
    aiDiscovery,
    aiBrand,
    aiQueries,
    googleSearch,
    googlePhrasesChecked: googleQueries,
    visibilityUsage: input.visibilityUsage ?? null,
    profiles,
    profilesCoverageNote,
    nameConfusionNote,
    richResults,
    opportunities,
    primaryInsight: insight,
    recommendations,
    leadAppendix: "",
    leadContextToken: null,
    technicalPagesLine,
  };
  if (!visibilityDemoAllowed()) report.isDemoData = false;

  report.leadAppendix = formatBusinessVisibilityLead(report);
  report.leadContextToken = signVisibilityLeadContext(report);
  return report;
}