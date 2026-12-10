import { NextResponse } from "next/server";
import { getAgencySession } from "@/lib/admin/auth";
import { listModuleDefinitions, estimateModule } from "@/lib/professional-audit/module-registry";

export async function GET() {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const modules = listModuleDefinitions().map((def) => ({
    ...def,
    estimate: estimateModule(def.moduleId),
  }));
  return NextResponse.json({ ok: true, modules, role: session.role });
}