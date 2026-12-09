import type { PublicScanToolId } from "./public-scan-config";

export function isPublicWave2ScanDisabled(toolId?: PublicScanToolId): boolean {
  const global = process.env.PUBLIC_WAVE2_SCAN_DISABLED?.trim().toLowerCase();
  if (global === "1" || global === "true" || global === "yes") return true;
  if (!toolId) return false;
  const perTool =
    toolId === "tracking_tags"
      ? process.env.PUBLIC_SCAN_TRACKING_TAGS_DISABLED
      : process.env.PUBLIC_SCAN_LEAD_READINESS_DISABLED;
  const v = perTool?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}