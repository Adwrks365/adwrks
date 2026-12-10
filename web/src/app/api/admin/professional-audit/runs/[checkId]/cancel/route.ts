import { NextResponse } from "next/server";
import { assertAdminMutationRequest } from "@/lib/admin/admin-csrf";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { cancelRemainingModules } from "@/lib/professional-audit/run-advance-atomic";

type Ctx = { params: Promise<{ checkId: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false, code: "unauthorized" }, { status: 401 });
  if (session.role !== "admin") return NextResponse.json({ ok: false, code: "forbidden" }, { status: 403 });
  if (!assertAdminMutationRequest(request)) return NextResponse.json({ ok: false, code: "csrf" }, { status: 403 });

  const { checkId } = await ctx.params;
  const lane = getAgencyDataLane();
  const ok = await cancelRemainingModules(checkId, lane);
  if (!ok) return NextResponse.json({ ok: false, code: "cancel_failed" }, { status: 503 });
  return NextResponse.json({ ok: true });
}