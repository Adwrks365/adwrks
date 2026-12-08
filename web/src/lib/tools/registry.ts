import { normalizePath, slugSegmentsFromPath } from "@/lib/content/paths";
import type { Locale } from "@/i18n/routing";
import {
  TOOL_PAGESPEED_EN_PATH,
  TOOL_PAGESPEED_HE_PATH,
  TOOL_ROI_EN_PATH,
  TOOL_ROI_HE_PATH,
  TOOLS_HUB_EN_PATH,
  TOOLS_HUB_HE_PATH,
} from "./paths";
import { getPageSpeedToolCopy } from "./pagespeed-tool-copy";
import { getRoiToolCopy } from "./roi-tool-copy";
import { getToolsHubCopy } from "./hub-copy";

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

export type ToolPageView = ToolsHubView | PageSpeedToolView | RoiToolView;

export function getToolPageView(path: string, locale: Locale): ToolPageView | null {
  const key = normalizePath(path);
  if (locale === "he") {
    if (key === TOOLS_HUB_HE_PATH) return { kind: "hub", path: key, locale, copy: getToolsHubCopy("he") };
    if (key === TOOL_PAGESPEED_HE_PATH) {
      return { kind: "pagespeed", path: key, locale, copy: getPageSpeedToolCopy("he") };
    }
    if (key === TOOL_ROI_HE_PATH) return { kind: "roi", path: key, locale, copy: getRoiToolCopy("he") };
  } else {
    if (key === TOOLS_HUB_EN_PATH) return { kind: "hub", path: key, locale, copy: getToolsHubCopy("en") };
    if (key === TOOL_PAGESPEED_EN_PATH) {
      return { kind: "pagespeed", path: key, locale, copy: getPageSpeedToolCopy("en") };
    }
    if (key === TOOL_ROI_EN_PATH) return { kind: "roi", path: key, locale, copy: getRoiToolCopy("en") };
  }
  return null;
}

export function toolsStaticParams(): { locale: Locale; slug: string[] }[] {
  const entries: { locale: Locale; path: string }[] = [
    { locale: "he", path: TOOLS_HUB_HE_PATH },
    { locale: "he", path: TOOL_PAGESPEED_HE_PATH },
    { locale: "he", path: TOOL_ROI_HE_PATH },
    { locale: "en", path: TOOLS_HUB_EN_PATH },
    { locale: "en", path: TOOL_PAGESPEED_EN_PATH },
    { locale: "en", path: TOOL_ROI_EN_PATH },
  ];
  return entries.map(({ locale, path }) => {
    const segments = slugSegmentsFromPath(path);
    if (locale === "en" && segments[0] === "en") {
      return { locale, slug: segments.slice(1) };
    }
    return { locale, slug: segments };
  });
}