import type { SupabaseClient } from "@supabase/supabase-js";
import { resolveIsraelDateFilterBounds } from "./admin-report-timezone";
import { getAgencyDataLane } from "./agency-lane";
import { isAgencyLeadStatus } from "./lead-status";

export type LeadsListQuery = {
  page?: number;
  pageSize?: number;
  status?: string;
  toolId?: string;
  source?: string;
  marketingSource?: string;
  q?: string;
  from?: string;
  to?: string;
  sort?: "created_at_desc" | "created_at_asc" | "updated_at_desc";
};

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

export function parseLeadsListQuery(searchParams: URLSearchParams): LeadsListQuery {
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number(searchParams.get("pageSize") || String(DEFAULT_PAGE_SIZE)) || DEFAULT_PAGE_SIZE),
  );
  const status = searchParams.get("status")?.trim() || undefined;
  const toolId = searchParams.get("toolId")?.trim() || undefined;
  const source = searchParams.get("source")?.trim() || undefined;
  const marketingSource = searchParams.get("marketingSource")?.trim().slice(0, 120) || undefined;
  const q = searchParams.get("q")?.trim().slice(0, 80) || undefined;
  const from = searchParams.get("from")?.trim() || undefined;
  const to = searchParams.get("to")?.trim() || undefined;
  const sort = (searchParams.get("sort")?.trim() as LeadsListQuery["sort"]) || "created_at_desc";
  return { page, pageSize, status, toolId, source, marketingSource, q, from, to, sort };
}

export async function fetchLeadsPage(supabase: SupabaseClient, query: LeadsListQuery) {
  const lane = getAgencyDataLane();
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let builder = supabase
    .from("agency_leads")
    .select(
      "lead_id, full_name, business_name, phone, email, website_url, source_label, form_id, tool_id, page_path, page_url, locale, status, notes, marketing_source, service_slug, data_lane, created_at, updated_at",
      { count: "exact" },
    )
    .eq("data_lane", lane);

  if (query.status && isAgencyLeadStatus(query.status)) {
    builder = builder.eq("status", query.status);
  }
  if (query.toolId) builder = builder.eq("tool_id", query.toolId);
  if (query.source) builder = builder.eq("source_label", query.source);
  if (query.marketingSource) builder = builder.eq("marketing_source", query.marketingSource);
  const dateBounds = resolveIsraelDateFilterBounds(query.from, query.to);
  if (dateBounds.fromIso) builder = builder.gte("created_at", dateBounds.fromIso);
  if (dateBounds.toIso) builder = builder.lte("created_at", dateBounds.toIso);
  if (query.q) {
    const escaped = query.q.replace(/[%_]/g, "");
    builder = builder.or(
      `full_name.ilike.%${escaped}%,phone.ilike.%${escaped}%,email.ilike.%${escaped}%`,
    );
  }

  const ascending = query.sort === "created_at_asc";
  const orderCol =
    query.sort === "updated_at_desc" ? "updated_at" : "created_at";
  builder = builder.order(orderCol, { ascending }).range(from, to);

  return builder;
}