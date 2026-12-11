import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { fetchDataForSeoOrganicLiveTaskUnchecked } from "@/lib/search-visibility/dataforseo-live-task";
import { resolveProviderSearchLocation } from "@/lib/search-visibility/provider-search-location";
import { dataforSeoResolvePoisonedResults } from "@/lib/search-visibility/dataforseo-request-options";
import { fullCheckBudgetContext } from "@/lib/search-visibility/visibility-check-context";
import { estimateGoogleVisibilityReserveMicros } from "./google-visibility-estimate";
import {
  fetchProfessionalGoogleVisibilitySerp,
  professionalGoogleVisibilitySerpCacheKey,
  PROFESSIONAL_SERP_CACHE_TTL_HOURS,
} from "./professional-google-visibility-cache";
import {
  type GoogleVisibilityPhraseRow,
  extractSerpLeaders,
  summarizeGoogleVisibilityKpis,
} from "./google-visibility-serp";
import {
  GOOGLE_VISIBILITY_MAX_PHRASES,
  type GoogleVisibilitySettings,
  normalizeGoogleVisibilitySettings,
  searchLocaleForMarket,
} from "./google-visibility-config";
import { estimateGoogleVisibilityCost } from "./google-visibility-estimate";
import { buildGoogleVisibilityFixtureModule } from "./google-visibility-fixtures";
import type { ProfessionalAuditInput, ProfessionalModuleResult } from "./types";
import {
  professionalAuditGoogleVisibilityFixtureAllowed,
  professionalAuditMockMode,
} from "./budget-config";

function domainFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, "");
  } catch {
    return url.replace(/^https?:\/\//i, "").split("/")[0] ?? "unknown";
  }
}

/** Live DataForSEO organic only — no visibility-full-check, OpenAI, or profile search. */
export async function runGoogleVisibilityLive(
  input: ProfessionalAuditInput,
  checkId: string,
): Promise<ProfessionalModuleResult> {
  const settings = normalizeGoogleVisibilitySettings({
    ...(input.googleVisibility ?? {}),
    approvedKeywords: input.googleVisibility?.approvedKeywords ?? [],
    market: input.market,
    locationLabelFromForm: input.locationLabel,
  });

  if (settings.approvedKeywords.length === 0) {
    return {
      moduleId: "google_visibility",
      status: "failed",
      provider: "DataForSEO",
      dataSourceLabel: "unavailable",
      checkedAt: new Date().toISOString(),
      summary: "לא הוגדרו ביטויי חיפוש מאושרים",
      limitations: ["יש לאשר לפחות ביטוי חיפוש אחד לפני הרצה"],
      payload: { code: "no_approved_keywords" },
      errorCode: "no_approved_keywords",
    };
  }

  if (settings.approvedKeywords.length > GOOGLE_VISIBILITY_MAX_PHRASES) {
    return {
      moduleId: "google_visibility",
      status: "failed",
      provider: "DataForSEO",
      dataSourceLabel: "unavailable",
      checkedAt: new Date().toISOString(),
      summary: "יותר מדי ביטויים",
      limitations: [`מקסימום ${GOOGLE_VISIBILITY_MAX_PHRASES} ביטויים בשלב זה`],
      payload: { code: "too_many_keywords" },
      errorCode: "too_many_keywords",
    };
  }

  const domain = domainFromUrl(input.websiteUrl);
  const locale = searchLocaleForMarket(input.market);
  const providerLocation = resolveProviderSearchLocation({
    countryCode: settings.countryCode,
    locale,
    searchLocation: settings.searchLocation,
  });

  const rows: GoogleVisibilityPhraseRow[] = [];
  let totalCostUsd = 0;
  let partial = false;
  let cacheHits = 0;
  let liveFetches = 0;
  const poisoned = dataforSeoResolvePoisonedResults();
  const dataLane = getAgencyDataLane();
  const reserveMicros = estimateGoogleVisibilityReserveMicros(settings);

  const runTasks = async () => {
    for (const device of settings.devices) {
      for (const query of settings.approvedKeywords) {
        const checkedAt = new Date().toISOString();
        try {
          const cacheKey = professionalGoogleVisibilitySerpCacheKey({
            phrase: query,
            locationCode: providerLocation.locationCode,
            language: settings.searchLanguageCode,
            device,
            depth: settings.depth,
            loadAsyncAiOverview: settings.loadAsyncAiOverview,
            resolvePoisonedResults: poisoned,
            dataLane,
          });

          const fetched = await fetchProfessionalGoogleVisibilitySerp({
            checkId,
            cacheKey,
            bypassCache: settings.forceRefresh === true,
            executeLive: () =>
              fetchDataForSeoOrganicLiveTaskUnchecked({
                query,
                locationCode: providerLocation.locationCode,
                language: settings.searchLanguageCode,
                device,
                domain,
                homeUrl: input.websiteUrl,
                depth: settings.depth,
                options: {
                  loadAsyncAiOverview: settings.loadAsyncAiOverview,
                  resolvePoisonedResults: poisoned,
                },
              }),
          });

          if (!fetched.ok) {
            partial = true;
            rows.push({
              query,
              device,
              organicPosition: null,
              organicUrl: null,
              organicPageNumber: null,
              organicDepthChecked: 0,
              organicDepthRequested: settings.depth,
              notFoundInRange: true,
              aiStatus: "unverified",
              aiCitationUrl: null,
              partialError: fetched.reason,
              topCompetitors: [],
              paidResultsSeen: 0,
              mapsResultsSeen: 0,
              checkedAt,
              dataCollectedAt: checkedAt,
              fromCache: false,
            });
            continue;
          }

          const result = fetched.result;
          if (fetched.fromCache) cacheHits += 1;
          else {
            liveFetches += 1;
            if (result.costUsd != null) totalCostUsd += result.costUsd;
          }
        const r = result.row;
        const serpItems = result.serpItems ?? [];
        const topCompetitors = extractSerpLeaders(serpItems, settings.depth, domain, 5);

        const notFound = r.organicPosition == null;
        if (r.partialError) partial = true;
        rows.push({
          query,
          device,
          organicPosition: r.organicPosition,
          organicUrl: r.organicUrl ?? null,
          organicPageNumber: r.organicPageNumber ?? null,
          organicDepthChecked: r.organicDepthChecked,
          organicDepthRequested: settings.depth,
          notFoundInRange: notFound,
          aiStatus: r.aiStatus,
          aiCitationUrl: r.aiCitationUrl ?? null,
          partialError: r.partialError ?? null,
          topCompetitors,
          paidResultsSeen: result.serpTypeCounts?.paid ?? 0,
          mapsResultsSeen: result.serpTypeCounts?.maps ?? 0,
          checkedAt,
          dataCollectedAt: fetched.collectedAt,
          fromCache: fetched.fromCache,
        });
        } catch {
          partial = true;
          rows.push({
            query,
            device,
            organicPosition: null,
            organicUrl: null,
            organicPageNumber: null,
            organicDepthChecked: 0,
            organicDepthRequested: settings.depth,
            notFoundInRange: true,
            aiStatus: "unverified",
            aiCitationUrl: null,
            partialError: "provider_error",
            topCompetitors: [],
            paidResultsSeen: 0,
            mapsResultsSeen: 0,
            checkedAt,
            dataCollectedAt: checkedAt,
            fromCache: false,
          });
        }
      }
    }
  };

  await fullCheckBudgetContext.run(
    {
      runId: checkId,
      reservedMicros: reserveMicros,
      confirmedMicros: 0,
      uncertainMicros: 0,
    },
    runTasks,
  );

  const kpis = summarizeGoogleVisibilityKpis(rows);
  const costBreakdown = estimateGoogleVisibilityCost(settings);
  const dataSourceLabel =
    cacheHits > 0 && liveFetches === 0 ? "cached" : liveFetches > 0 ? "live" : cacheHits > 0 ? "mixed" : "live";

  return {
    moduleId: "google_visibility",
    status: partial ? "partial" : "completed",
    provider: "DataForSEO",
    dataSourceLabel,
    checkedAt: new Date().toISOString(),
    summary: `נבדקו ${kpis.tested} ביטויים · נמצאו ${kpis.found} · בעשירייה ${kpis.top10}`,
    limitations: [
      `מיקום החיפוש: ${providerLocation.reportSearchLabel} · שפה ${settings.searchLanguageCode} · עומק עד ${settings.depth} תוצאות אורגניות.`,
      notFoundInRangeLabel(),
      "מודעות ממומנות ומפות אינן נספרות כמיקום אורגני.",
      settings.loadAsyncAiOverview
        ? "AI Overview — דגימה מ-SERP בלבד, לא מיקום רשמי בגוגל."
        : "AI Overview לא נטען בבקשה זו.",
      cacheHits > 0
        ? `${cacheHits} משימות מהמטמון המקצועי (TTL ${PROFESSIONAL_SERP_CACHE_TTL_HOURS}ש׳) — לא נגבה ספק מחדש עבורן.`
        : "אין שימוש במטמון — כל המשימות נאספו חי.",
    ],
    payload: {
      checkId,
      settings,
      rows,
      kpis,
      locationReportLabel: providerLocation.reportSearchLabel,
      providerLocationCode: providerLocation.locationCode,
      countryCode: settings.countryCode,
      searchLanguageCode: settings.searchLanguageCode,
      domain,
      costEstimateUsd: costBreakdown.totalUsdTypical,
      costEstimateMaxUsd: costBreakdown.totalUsdMax,
      cacheHits,
      liveFetches,
      serpCacheTtlHours: PROFESSIONAL_SERP_CACHE_TTL_HOURS,
    },
    costUsdActual: Number(totalCostUsd.toFixed(6)),
  };
}

function notFoundInRangeLabel(): string {
  return "לא נמצא בטווח שנבדק אינו אומר שהאתר לא מאונדקס בגוגל.";
}

export async function runGoogleVisibilityModule(
  input: ProfessionalAuditInput,
  checkId: string,
): Promise<ProfessionalModuleResult> {
  if (professionalAuditMockMode() || professionalAuditGoogleVisibilityFixtureAllowed()) {
    return buildGoogleVisibilityFixtureModule(input, "top10");
  }
  return runGoogleVisibilityLive(input, checkId);
}