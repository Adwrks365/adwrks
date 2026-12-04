import { NextResponse } from "next/server";
import { authorizeDataForSeoAuditRequest } from "@/lib/search-visibility/dataforseo-audit-auth";
import { runDataForSeoSovAudit } from "@/lib/search-visibility/dataforseo-audit-run";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Temporary preview-only audit runner — remove after PR #52 experiment. */
export async function POST(request: Request) {
  if (!authorizeDataForSeoAuditRequest(request)) {
    return NextResponse.json({ ok: false, message: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await runDataForSeoSovAudit();
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "audit_failed";
    if (message === "missing_dataforseo_credentials") {
      return NextResponse.json({ ok: false, message }, { status: 503 });
    }
    return NextResponse.json({ ok: false, message: "audit_failed" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: false, message: "method_not_allowed" }, { status: 405 });
}