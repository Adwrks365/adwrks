import { redirect } from "next/navigation";
import { adminProfileMatchesDeploymentLane } from "./profile-env-lane";
import { adminAuthConfigured, createAdminServerClient } from "./supabase-server";

export type AgencyRole = "admin" | "manager";

type AdminProfileRow = {
  role: AgencyRole;
  display_name: string | null;
  is_active: boolean | null;
  env_lane: string | null;
};

export async function getAgencySession() {
  if (!adminAuthConfigured()) return null;
  let supabase;
  try {
    supabase = await createAdminServerClient();
  } catch {
    return null;
  }
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  const bannedUntil = (data.user as { banned_until?: string | null }).banned_until;
  if (bannedUntil && new Date(bannedUntil).getTime() > Date.now()) return null;

  const { data: profile } = await supabase
    .from("agency_admin_profiles")
    .select("role, display_name, is_active, env_lane")
    .eq("user_id", data.user.id)
    .maybeSingle();

  const row = profile as AdminProfileRow | null;
  if (!row?.role || row.is_active === false || !adminProfileMatchesDeploymentLane(row.env_lane)) {
    return null;
  }

  return {
    user: data.user,
    email: data.user.email ?? null,
    role: row.role,
    displayName: row.display_name,
    envLane: row.env_lane,
  };
}

export async function requireAgencySession(minRole: AgencyRole = "manager") {
  const session = await getAgencySession();
  if (!session) redirect("/admin/login/");
  if (minRole === "admin" && session.role !== "admin") {
    redirect("/admin/?forbidden=1");
  }
  return session;
}

export function agencyLeadsStoreEnabled(): boolean {
  return process.env.AGENCY_LEADS_STORE?.trim().toLowerCase() === "supabase";
}