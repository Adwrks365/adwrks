import { adminProfileMatchesDeploymentLane } from "./profile-env-lane";
import { createAdminServiceClient } from "./supabase-server";

/** Recovery cannot provision admins — only active profiles on the current deployment lane. */
export async function adminPasswordRecoveryEligible(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return false;

  if (process.env.ADWRKS_E2E_MOCK_ADMIN_RPC === "allow") {
    return false;
  }

  const service = createAdminServiceClient();
  let page = 1;
  const perPage = 200;

  for (let guard = 0; guard < 20; guard++) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) return false;

    const user = data.users.find((u) => u.email?.toLowerCase() === normalized);
    if (user) {
      const { data: profile } = await service
        .from("agency_admin_profiles")
        .select("role, is_active, env_lane")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!profile?.role || profile.is_active === false) return false;
      return adminProfileMatchesDeploymentLane(
        (profile as { env_lane?: string | null }).env_lane,
      );
    }

    if (data.users.length < perPage) return false;
    page++;
  }
  return false;
}