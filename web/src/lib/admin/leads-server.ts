import { createHash } from "node:crypto";
import type { AgencyDataLane } from "./agency-lane";
import { getAgencyDataLane } from "./agency-lane";
import { createAdminServiceClient } from "./supabase-server";
import { agencyLeadsStoreEnabled } from "./auth";

export type AgencyLeadInsert = {
  fullName: string;
  businessName?: string;
  phone: string;
  email?: string;
  websiteUrl?: string;
  sourceLabel: string;
  formId: string;
  formLabelHe: string;
  toolId?: string;
  serviceSlug?: string;
  serviceLabelHe: string;
  marketingSource: string;
  pagePath?: string;
  pageUrl?: string;
  locale: "he" | "en";
  visibilityCheckId?: string;
  resendMessageId?: string;
  dataLane?: AgencyDataLane;
};

/** Exported for integration tests (deterministic lead de-duplication). */
export function computeAgencyLeadIdempotencyKey(input: AgencyLeadInsert): string {
  const lane = input.dataLane ?? getAgencyDataLane();
  const day = new Date().toISOString().slice(0, 10);
  const raw = [
    lane,
    day,
    input.phone,
    input.pagePath ?? "",
    input.formId,
    input.toolId ?? "",
    input.visibilityCheckId ?? "",
  ].join("|");
  return createHash("sha256").update(raw).digest("hex").slice(0, 40);
}

const PERSIST_TIMEOUT_MS = 12_000;

/** Fail-open: email path must succeed even if DB insert fails. */
export async function persistAgencyLeadIfEnabled(input: AgencyLeadInsert): Promise<void> {
  if (!agencyLeadsStoreEnabled()) return;

  const lane = input.dataLane ?? getAgencyDataLane();
  const idempotency = computeAgencyLeadIdempotencyKey({ ...input, dataLane: lane });

  const work = async () => {
    const supabase = createAdminServiceClient();
    const { error } = await supabase.from("agency_leads").upsert(
      {
        full_name: input.fullName,
        business_name: input.businessName?.trim() || null,
        phone: input.phone,
        email: input.email?.trim() || null,
        website_url: input.websiteUrl?.trim() || null,
        source_label: input.sourceLabel,
        form_id: input.formId,
        tool_id: input.toolId ?? null,
        page_path: input.pagePath ?? null,
        page_url: input.pageUrl ?? null,
        locale: input.locale,
        service_slug: input.serviceSlug ?? null,
        marketing_source: input.marketingSource,
        visibility_check_id: input.visibilityCheckId ?? null,
        resend_message_id: input.resendMessageId ?? null,
        idempotency_key: idempotency,
        data_lane: lane,
        status: "new",
      },
      { onConflict: "idempotency_key", ignoreDuplicates: true },
    );
    if (error) {
      console.error("[agency-leads] persist_supabase_error", {
        code: error.code,
        message: error.message,
        formId: input.formId,
        lane,
        idempotencyPrefix: idempotency.slice(0, 8),
      });
    }
  };

  try {
    await Promise.race([
      work(),
      new Promise<void>((_, reject) => {
        setTimeout(() => reject(new Error("persist_timeout")), PERSIST_TIMEOUT_MS);
      }),
    ]);
  } catch (err) {
    console.error("[agency-leads] persist_failed", {
      message: err instanceof Error ? err.message : "unknown",
      formId: input.formId,
      lane,
    });
  }
}