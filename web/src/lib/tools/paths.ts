export const TOOLS_HUB_HE_PATH = "/כלי-בדיקה/" as const;
export const TOOLS_HUB_EN_PATH = "/en/tools/" as const;

export const TOOL_PAGESPEED_HE_PATH = "/כלי-בדיקה/בדיקת-מהירות-אתר/" as const;
export const TOOL_PAGESPEED_EN_PATH = "/en/tools/website-speed-test/" as const;

export const TOOL_ROI_HE_PATH = "/כלי-בדיקה/מחשבון-roi/" as const;
export const TOOL_ROI_EN_PATH = "/en/tools/roi-calculator/" as const;

export const TOOL_WEBSITE_COST_HE_PATH = "/כלי-בדיקה/מחשבון-עלות-בניית-אתר/" as const;
export const TOOL_WEBSITE_COST_EN_PATH = "/en/tools/website-cost-calculator/" as const;

export const TOOL_ROAS_HE_PATH = "/כלי-בדיקה/מחשבון-roas/" as const;
export const TOOL_ROAS_EN_PATH = "/en/tools/roas-calculator/" as const;

export const TOOL_CPL_HE_PATH = "/כלי-בדיקה/מחשבון-עלות-ליד/" as const;
export const TOOL_CPL_EN_PATH = "/en/tools/cpl-calculator/" as const;

export const TOOL_AD_BUDGET_HE_PATH = "/כלי-בדיקה/מחשבון-תקציב-פרסום/" as const;
export const TOOL_AD_BUDGET_EN_PATH = "/en/tools/advertising-budget-calculator/" as const;

export const TOOL_TRACKING_TAGS_HE_PATH = "/כלי-בדיקה/בדיקת-תגי-מדידה/" as const;
export const TOOL_TRACKING_TAGS_EN_PATH = "/en/tools/tracking-tag-checker/" as const;

export const TOOL_LEAD_READINESS_HE_PATH = "/כלי-בדיקה/בדיקת-מוכנות-לקבלת-פניות/" as const;
export const TOOL_LEAD_READINESS_EN_PATH = "/en/tools/lead-readiness-checker/" as const;

const TOOL_ALTERNATES: { he: string; en: string }[] = [
  { he: TOOLS_HUB_HE_PATH, en: TOOLS_HUB_EN_PATH },
  { he: TOOL_PAGESPEED_HE_PATH, en: TOOL_PAGESPEED_EN_PATH },
  { he: TOOL_ROI_HE_PATH, en: TOOL_ROI_EN_PATH },
  { he: TOOL_WEBSITE_COST_HE_PATH, en: TOOL_WEBSITE_COST_EN_PATH },
  { he: TOOL_ROAS_HE_PATH, en: TOOL_ROAS_EN_PATH },
  { he: TOOL_CPL_HE_PATH, en: TOOL_CPL_EN_PATH },
  { he: TOOL_AD_BUDGET_HE_PATH, en: TOOL_AD_BUDGET_EN_PATH },
  { he: TOOL_TRACKING_TAGS_HE_PATH, en: TOOL_TRACKING_TAGS_EN_PATH },
  { he: TOOL_LEAD_READINESS_HE_PATH, en: TOOL_LEAD_READINESS_EN_PATH },
];

const ROUTABLE = new Set<string>(
  TOOL_ALTERNATES.flatMap((p) => [p.he, p.en]),
);

/** Local normalize — avoids importing content/paths → site (middleware edge cycle). */
function normalizeToolPath(path: string): string {
  if (!path || path === "/") return "/";
  let p = path.startsWith("/") ? path : `/${path}`;
  p = p
    .split("/")
    .map((segment) => {
      if (!segment) return segment;
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/");
  return p.endsWith("/") ? p : `${p}/`;
}

export function isToolsRoutablePath(path: string): boolean {
  return ROUTABLE.has(normalizeToolPath(path));
}

export function toolsAlternatePaths(path: string): { he: string; en: string } | null {
  const key = normalizeToolPath(path);
  return TOOL_ALTERNATES.find((p) => p.he === key || p.en === key) ?? null;
}

export function toolsSitemapPaths(locale: "he" | "en"): string[] {
  const suffix = locale === "en" ? "en" : "he";
  return TOOL_ALTERNATES.map((p) => p[suffix]);
}