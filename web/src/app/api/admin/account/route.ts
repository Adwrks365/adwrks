import { NextResponse } from "next/server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { getAgencySession } from "@/lib/admin/auth";
import { adminProfileMatchesDeploymentLane } from "@/lib/admin/profile-env-lane";

const ROLE_LABELS = { admin: "מנהל מערכת", manager: "צפייה בלבד" } as const;

export async function GET() {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const deploymentLane = getAgencyDataLane();
  return NextResponse.json({
    ok: true,
    email: session.email,
    displayName: session.displayName,
    role: session.role,
    roleLabel: ROLE_LABELS[session.role],
    profileEnvLane: session.envLane,
    deploymentLane,
    deploymentLabel: deploymentLane === "preview" ? "סביבת בדיקות (Preview)" : "ייצור (Production)",
    laneAligned: adminProfileMatchesDeploymentLane(session.envLane),
  });
}