import { normalizePath } from "@/lib/content/paths";

export const TOOLS_HUB_HE_PATH = "/כלי-בדיקה/" as const;
export const TOOLS_HUB_EN_PATH = "/en/tools/" as const;

export const TOOL_PAGESPEED_HE_PATH = "/כלי-בדיקה/בדיקת-מהירות-אתר/" as const;
export const TOOL_PAGESPEED_EN_PATH = "/en/tools/website-speed-test/" as const;

export const TOOL_ROI_HE_PATH = "/כלי-בדיקה/מחשבון-roi/" as const;
export const TOOL_ROI_EN_PATH = "/en/tools/roi-calculator/" as const;

const TOOL_ALTERNATES: { he: string; en: string }[] = [
  { he: TOOLS_HUB_HE_PATH, en: TOOLS_HUB_EN_PATH },
  { he: TOOL_PAGESPEED_HE_PATH, en: TOOL_PAGESPEED_EN_PATH },
  { he: TOOL_ROI_HE_PATH, en: TOOL_ROI_EN_PATH },
];

const ROUTABLE = new Set<string>(
  TOOL_ALTERNATES.flatMap((p) => [p.he, p.en]),
);

export function isToolsRoutablePath(path: string): boolean {
  return ROUTABLE.has(normalizePath(path));
}

export function toolsAlternatePaths(path: string): { he: string; en: string } | null {
  const key = normalizePath(path);
  return TOOL_ALTERNATES.find((p) => p.he === key || p.en === key) ?? null;
}

export function toolsSitemapPaths(locale: "he" | "en"): string[] {
  const suffix = locale === "en" ? "en" : "he";
  return TOOL_ALTERNATES.map((p) => p[suffix]);
}