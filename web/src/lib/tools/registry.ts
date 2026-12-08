import { normalizePath, slugSegmentsFromPath } from "@/lib/content/paths";
import type { Locale } from "@/i18n/routing";
import {
  TOOL_AD_BUDGET_EN_PATH,
  TOOL_AD_BUDGET_HE_PATH,
  TOOL_CPL_EN_PATH,
  TOOL_CPL_HE_PATH,
  TOOL_PAGESPEED_EN_PATH,
  TOOL_PAGESPEED_HE_PATH,
  TOOL_ROAS_EN_PATH,
  TOOL_ROAS_HE_PATH,
  TOOL_ROI_EN_PATH,
  TOOL_ROI_HE_PATH,
  TOOL_WEBSITE_COST_EN_PATH,
  TOOL_WEBSITE_COST_HE_PATH,
  TOOLS_HUB_EN_PATH,
  TOOLS_HUB_HE_PATH,
} from "./paths";
import { getPageSpeedToolCopy } from "./pagespeed-tool-copy";
import { getRoiToolCopy } from "./roi-tool-copy";
import { getToolsHubCopy } from "./hub-copy";
import {
  getAdBudgetMarketingToolCopy,
  getCplMarketingToolCopy,
  getRoasMarketingToolCopy,
  getWebsiteCostToolCopy,
} from "./wave1-tool-copies";
import type { MarketingToolCopy } from "./marketing-tool-copy";

export type ToolsHubView = {
  kind: "hub";
  path: string;
  locale: Locale;
  copy: ReturnType<typeof getToolsHubCopy>;
};

export type PageSpeedToolView = {
  kind: "pagespeed";
  path: string;
  locale: Locale;
  copy: ReturnType<typeof getPageSpeedToolCopy>;
};

export type RoiToolView = {
  kind: "roi";
  path: string;
  locale: Locale;
  copy: ReturnType<typeof getRoiToolCopy>;
};

export type Wave1CalculatorKind = "website_cost" | "roas" | "cpl" | "ad_budget";

export type Wave1CalculatorToolView = {
  kind: Wave1CalculatorKind;
  path: string;
  locale: Locale;
  copy: MarketingToolCopy;
};

export type ToolPageView =
  | ToolsHubView
  | PageSpeedToolView
  | RoiToolView
  | Wave1CalculatorToolView;

function wave1View(
  kind: Wave1CalculatorKind,
  path: string,
  locale: Locale,
): Wave1CalculatorToolView {
  const copyByKind = {
    website_cost: getWebsiteCostToolCopy,
    roas: getRoasMarketingToolCopy,
    cpl: getCplMarketingToolCopy,
    ad_budget: getAdBudgetMarketingToolCopy,
  } as const;
  return { kind, path, locale, copy: copyByKind[kind](locale) };
}

export function getToolPageView(path: string, locale: Locale): ToolPageView | null {
  const key = normalizePath(path);
  if (locale === "he") {
    if (key === TOOLS_HUB_HE_PATH) return { kind: "hub", path: key, locale, copy: getToolsHubCopy("he") };
    if (key === TOOL_PAGESPEED_HE_PATH) {
      return { kind: "pagespeed", path: key, locale, copy: getPageSpeedToolCopy("he") };
    }
    if (key === TOOL_ROI_HE_PATH) return { kind: "roi", path: key, locale, copy: getRoiToolCopy("he") };
    if (key === TOOL_WEBSITE_COST_HE_PATH) return wave1View("website_cost", key, "he");
    if (key === TOOL_ROAS_HE_PATH) return wave1View("roas", key, "he");
    if (key === TOOL_CPL_HE_PATH) return wave1View("cpl", key, "he");
    if (key === TOOL_AD_BUDGET_HE_PATH) return wave1View("ad_budget", key, "he");
  } else {
    if (key === TOOLS_HUB_EN_PATH) return { kind: "hub", path: key, locale, copy: getToolsHubCopy("en") };
    if (key === TOOL_PAGESPEED_EN_PATH) {
      return { kind: "pagespeed", path: key, locale, copy: getPageSpeedToolCopy("en") };
    }
    if (key === TOOL_ROI_EN_PATH) return { kind: "roi", path: key, locale, copy: getRoiToolCopy("en") };
    if (key === TOOL_WEBSITE_COST_EN_PATH) return wave1View("website_cost", key, "en");
    if (key === TOOL_ROAS_EN_PATH) return wave1View("roas", key, "en");
    if (key === TOOL_CPL_EN_PATH) return wave1View("cpl", key, "en");
    if (key === TOOL_AD_BUDGET_EN_PATH) return wave1View("ad_budget", key, "en");
  }
  return null;
}

export function toolsStaticParams(): { locale: Locale; slug: string[] }[] {
  const entries: { locale: Locale; path: string }[] = [
    { locale: "he", path: TOOLS_HUB_HE_PATH },
    { locale: "he", path: TOOL_PAGESPEED_HE_PATH },
    { locale: "he", path: TOOL_ROI_HE_PATH },
    { locale: "he", path: TOOL_WEBSITE_COST_HE_PATH },
    { locale: "he", path: TOOL_ROAS_HE_PATH },
    { locale: "he", path: TOOL_CPL_HE_PATH },
    { locale: "he", path: TOOL_AD_BUDGET_HE_PATH },
    { locale: "en", path: TOOLS_HUB_EN_PATH },
    { locale: "en", path: TOOL_PAGESPEED_EN_PATH },
    { locale: "en", path: TOOL_ROI_EN_PATH },
    { locale: "en", path: TOOL_WEBSITE_COST_EN_PATH },
    { locale: "en", path: TOOL_ROAS_EN_PATH },
    { locale: "en", path: TOOL_CPL_EN_PATH },
    { locale: "en", path: TOOL_AD_BUDGET_EN_PATH },
  ];
  return entries.map(({ locale, path }) => {
    const segments = slugSegmentsFromPath(path);
    if (locale === "en" && segments[0] === "en") {
      return { locale, slug: segments.slice(1) };
    }
    return { locale, slug: segments };
  });
}