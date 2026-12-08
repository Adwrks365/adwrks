import { redirect } from "next/navigation";
import { adminAuthConfigured, createAdminServerClient } from "./supabase-server";

export type AgencyRole = "admin" | "manager";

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
  const { data: profile } = await supabase
    .from("agency_admin_profiles")
    .select("role, display_name")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!profile?.role) return null;
  return {
    user: data.user,
    role: profile.role as AgencyRole,
    displayName: profile.display_name as string | null,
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