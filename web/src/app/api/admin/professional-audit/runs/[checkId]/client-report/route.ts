import { NextResponse } from "next/server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { loadClientReportByCheckId } from "@/lib/professional-audit/load-client-report";

type Ctx = { params: Promise<{ checkId: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session || session.role !== "admin") return NextResponse.json({ ok: false }, { status: 403 });

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const report = await loadClientReportByCheckId(checkId, lane);
  if (!report) return NextResponse.json({ ok: false, code: "no_report" }, { status: 404 });

  return NextResponse.json({ ok: true, report });
}