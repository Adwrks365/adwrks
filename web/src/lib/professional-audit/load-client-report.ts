import { createAdminServiceClient } from "@/lib/admin/supabase-server";
import type { ProfessionalModuleResult } from "./types";
import { buildClientSafeReport, type ClientSafeReport } from "./client-report-model";
import { buildQaPublicReportFixture, isQaPublicReportFixtureEnabled } from "./qa-fixture-report";

export async function loadClientReportByCheckId(
  checkId: string,
  dataLane: "prod" | "preview",
): Promise<ClientSafeReport | null> {
  if (isQaPublicReportFixtureEnabled() && checkId === "qa-visual-fixture-check") {
    return buildQaPublicReportFixture();
  }

  const supabase = createAdminServiceClient();
  const { data, error } = await supabase
    .from("agency_check_runs")
    .select("check_id, website_url, status, result_json, created_at, completed_at")
    .eq("check_id", checkId)
    .eq("data_lane", dataLane)
    .eq("tool_id", "professional_audit")
    .maybeSingle();

  if (error || !data) return null;

  const raw = data.result_json as {
    input?: { businessName?: string; market?: { language?: string } };
    startedAt?: string;
    finishedAt?: string;
    report?: { modules?: ProfessionalModuleResult[] };
    modules?: ProfessionalModuleResult[];
  } | null;

  const modules = raw?.report?.modules ?? raw?.modules ?? [];
  if (!modules.length) return null;

  const reportLanguage = raw?.input?.market?.language === "en" ? "en" : "he";

  return buildClientSafeReport({
    businessName: raw?.input?.businessName,
    websiteUrl: data.website_url,
    createdAt: raw?.startedAt ?? data.created_at,
    finishedAt: raw?.finishedAt ?? data.completed_at ?? undefined,
    reportLanguage,
    modules,
  });
}