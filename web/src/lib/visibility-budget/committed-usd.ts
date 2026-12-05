import { businessAiProviderMode } from "@/lib/business-visibility/ai-provider-mode";
import { DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD } from "@/lib/business-visibility/domain-authority";
import type { BusinessVisibilityReport } from "@/lib/business-visibility/types";
import { OPENAI_VISIBILITY_RESERVE_USD } from "./config";

const PUBLIC_PROFILE_SERP_USD = Number.parseFloat(
  process.env.VISIBILITY_PUBLIC_PROFILE_RESERVE_USD ?? "0.012",
);

export function committedUsdFromBusinessVisibilityReport(
  report: BusinessVisibilityReport,
  reservationReservedUsd: number,
): number {
  let total = report.googleSearch?.providerCostUsd ?? 0;

  if (businessAiProviderMode() === "live" && report.aiQueries.some((q) => !q.rawError)) {
    total += OPENAI_VISIBILITY_RESERVE_USD;
  }
  if (report.publicProfileSearchCompleted) {
    total += PUBLIC_PROFILE_SERP_USD;
  }
  if (report.domainAuthority?.provider === "dataforseo") {
    total += DATAFORSEO_BACKLINKS_SUMMARY_ESTIMATE_USD;
  }

  return Number(Math.min(reservationReservedUsd, Math.max(0, total)).toFixed(4));
}

export function committedUsdFromSearchVisibilityReport(
  providerCostUsd: number | null | undefined,
  reservationReservedUsd: number,
): number {
  const total = providerCostUsd ?? 0;
  return Number(Math.min(reservationReservedUsd, Math.max(0, total)).toFixed(4));
}