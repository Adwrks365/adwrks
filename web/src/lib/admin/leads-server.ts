import { createHash } from "node:crypto";
import { createAdminServiceClient } from "./supabase-server";
import { agencyLeadsStoreEnabled } from "./auth";

export type AgencyLeadInsert = {
  fullName: string;
  businessName?: string;
  phone: string;
  email?: string;
  websiteUrl?: string;
  sourceLabel: string;
  toolId?: string;
  pagePath?: string;
  pageUrl?: string;
  locale: "he" | "en";
  visibilityCheckId?: string;
  resendMessageId?: string;
};

function idempotencyKey(input: AgencyLeadInsert): string {
  const day = new Date().toISOString().slice(0, 10);
  const raw = [day, input.phone, input.pagePath ?? "", input.toolId ?? "", input.sourceLabel].join("|");
  return createHash("sha256").update(raw).digest("hex").slice(0, 40);
}

/** Fail-open: email path must succeed even if DB insert fails. */
export async function persistAgencyLeadIfEnabled(input: AgencyLeadInsert): Promise<void> {
  if (!agencyLeadsStoreEnabled()) return;
  try {
    const supabase = createAdminServiceClient();
    const idempotency = idempotencyKey(input);
    const { error } = await supabase.from("agency_leads").upsert(
      {
        full_name: input.fullName,
        business_name: input.businessName?.trim() || null,
        phone: input.phone,
        email: input.email?.trim() || null,
        website_url: input.websiteUrl?.trim() || null,
        source_label: input.sourceLabel,
        tool_id: input.toolId ?? null,
        page_path: input.pagePath ?? null,
        page_url: input.pageUrl ?? null,
        locale: input.locale,
        visibility_check_id: input.visibilityCheckId ?? null,
        resend_message_id: input.resendMessageId ?? null,
        idempotency_key: idempotency,
        status: "new",
      },
      { onConflict: "idempotency_key", ignoreDuplicates: true },
    );
    if (error) {
      console.error("[agency-leads] persist_supabase_error", {
        code: error.code,
        message: error.message,
        sourceLabel: input.sourceLabel,
        idempotencyPrefix: idempotency.slice(0, 8),
      });
    }
  } catch (err) {
    console.error("[agency-leads] persist_failed", {
      message: err instanceof Error ? err.message : "unknown",
      sourceLabel: input.sourceLabel,
    });
  }
}