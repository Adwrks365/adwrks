import { NextResponse } from "next/server";
import { getAgencySession } from "@/lib/admin/auth";
import { buildProfessionalAuditEstimate } from "@/lib/professional-audit/cost-estimate";
import type { ProfessionalAuditModuleId } from "@/lib/professional-audit/types";

export async function POST(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await request.json()) as { moduleIds?: string[] };
  const moduleIds = (body.moduleIds ?? []).filter(Boolean) as ProfessionalAuditModuleId[];
  if (moduleIds.length === 0) return NextResponse.json({ ok: false, code: "no_modules" }, { status: 400 });

  return NextResponse.json({
    ok: true,
    estimate: buildProfessionalAuditEstimate(moduleIds),
    role: session.role,
  });
}