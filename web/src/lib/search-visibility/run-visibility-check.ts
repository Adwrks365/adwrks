import type { SiteKind } from "../site-check/site-kind";
import { fetchDataForSeoVisibility } from "./dataforseo-provider";
import { paidSearchProvider, visibilityProviderMode } from "./provider-mode";
import { resolveProviderSearchLocation, type SearchLocationSelection } from "./provider-search-location";
import { fetchScrapingdogVisibility } from "./scrapingdog-provider";
import { searchLanguageLabel } from "./search-language-label";
import { buildVisibilityInsight, formatLeadAppendix } from "./visibility-insight";
import { mockScenario } from "./mock-provider";
import { visibilityDemoAllowed } from "../business-visibility/visibility-demo-env";
import type { SearchVisibilityLocale, SearchVisibilityReport } from "./types";

export { visibilityProviderMode } from "./provider-mode";

export async function runVisibilityCheck(input: {
  locale: SearchVisibilityLocale;
  domain: string;
  homeUrl: string;
  serviceUrl?: string | null;
  siteKind: SiteKind;
  queries: string[];
  country: string;
  language: string;
  device: "mobile" | "desktop";
  partialScan: boolean;
  demoScenario?: string;
  searchLocation: SearchLocationSelection;
}): Promise<SearchVisibilityReport | null> {
  const mode = visibilityProviderMode();
  if (mode === "off") return null;

  const queries = input.queries.map((q) => q.trim()).filter(Boolean).slice(0, 3);
  if (queries.length === 0) return null;

  const providerLocation = resolveProviderSearchLocation({
    countryCode: input.country,
    locale: input.locale,
    searchLocation: input.searchLocation,
  });
  const languageLabel = searchLanguageLabel(input.language, input.locale);

  let provider: SearchVisibilityReport["provider"];
  let isDemoData: boolean;
  let rows: SearchVisibilityReport["rows"];
  let partial: boolean;
  let providerCostUsd: number | null = null;

  if (mode === "live") {
    const paid = paidSearchProvider();
    provider = paid === "scrapingdog" ? "scrapingdog" : "dataforseo";
    isDemoData = false;
    const live =
      paid === "scrapingdog"
        ? await fetchScrapingdogVisibility({
            queries,
            locationCode: providerLocation.locationCode,
            language: input.language,
            device: input.device,
            countryCode: input.country,
            domain: input.domain,
            homeUrl: input.homeUrl,
            serviceUrl: input.serviceUrl,
          })
        : await fetchDataForSeoVisibility({
            queries,
            locationCode: providerLocation.locationCode,
            language: input.language,
            device: input.device,
            domain: input.domain,
            homeUrl: input.homeUrl,
            serviceUrl: input.serviceUrl,
          });
    if (!live) return null;
    rows = live.rows;
    partial = live.partial;
    if (paid !== "scrapingdog") {
      providerCostUsd = (live as { providerCostUsd?: number | null }).providerCostUsd ?? null;
    }
    const report: SearchVisibilityReport = {
      ok: true,
      partial,
      provider,
      isDemoData,
      checkedAt: new Date().toISOString(),
      country: input.country,
      locationLabel: providerLocation.reportSearchLabel,
      providerLocationCode: providerLocation.locationCode,
      searchGranularity: providerLocation.granularity,
      language: input.language,
      languageLabel,
      device: input.device,
      rows,
      insight: buildVisibilityInsight({
        locale: input.locale,
        siteKind: input.siteKind,
        rows,
        homeUrl: input.homeUrl,
        partialScan: input.partialScan || partial,
      }),
      leadAppendix: "",
      providerCostUsd,
    };
    report.leadAppendix = formatLeadAppendix({ locale: input.locale, report });
    return report;
  } else if (!visibilityDemoAllowed()) {
    return null;
  } else {
    provider = "mock";
    isDemoData = true;
    const mock = mockScenario({
      scenario: input.demoScenario ?? process.env.SEARCH_VISIBILITY_DEMO_SCENARIO,
      domain: input.domain,
      queries,
      homeUrl: input.homeUrl,
      serviceUrl: input.serviceUrl,
    });
    rows = mock.rows;
    partial = mock.partial;
  }

  const insight = buildVisibilityInsight({
    locale: input.locale,
    siteKind: input.siteKind,
    rows,
    homeUrl: input.homeUrl,
    partialScan: input.partialScan || partial,
  });

  const report: SearchVisibilityReport = {
    ok: true,
    partial,
    provider,
    isDemoData,
    checkedAt: new Date().toISOString(),
    country: input.country,
    locationLabel: providerLocation.reportSearchLabel,
    providerLocationCode: providerLocation.locationCode,
    searchGranularity: providerLocation.granularity,
    language: input.language,
    languageLabel,
    device: input.device,
    rows,
    insight,
    leadAppendix: "",
  };
  report.leadAppendix = formatLeadAppendix({ locale: input.locale, report });
  return report;
}