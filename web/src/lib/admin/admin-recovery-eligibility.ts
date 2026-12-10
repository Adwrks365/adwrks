import { getAgencyDataLane } from "./agency-lane";
import {
  adminProfileMatchesDeploymentLane,
  isAgencyAdminRecoveryRole,
} from "./profile-env-lane";
import { createAdminServiceClient } from "./supabase-server";

function rpcUnavailable(error: { code?: string; message?: string }): boolean {
  return (
    error.code === "PGRST202" ||
    Boolean(error.message?.includes("agency_admin_recovery_eligible_by_email")) ||
    error.code === "42883"
  );
}

/** Recovery cannot provision admins — only active profiles on the current deployment lane. */
export async function adminPasswordRecoveryEligible(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return false;

  if (process.env.ADWRKS_E2E_MOCK_ADMIN_RPC === "allow") {
    return false;
  }

  const service = createAdminServiceClient();
  const deploymentLane = getAgencyDataLane();

  const { data: rpcData, error: rpcError } = await service.rpc(
    "agency_admin_recovery_eligible_by_email",
    {
      p_email: normalized,
      p_deployment_lane: deploymentLane,
    },
  );

  if (!rpcError) {
    return rpcData === true;
  }

  if (!rpcUnavailable(rpcError)) {
    console.error("[admin-recovery] eligibility_rpc_error", {
      code: rpcError.code,
      message: rpcError.message?.slice(0, 160),
    });
  }

  // Fallback (legacy): listUsers + profile row. Fails when service_role has no SELECT on
  // agency_admin_profiles (42501) even if the admin can log in via authenticated self-read RLS.
  let page = 1;
  const perPage = 200;

  for (let guard = 0; guard < 20; guard++) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users?.length) {
      if (error) {
        console.error("[admin-recovery] eligibility_list_users_error", {
          message: error.message?.slice(0, 160),
        });
      }
      return false;
    }

    const user = data.users.find((u) => u.email?.toLowerCase() === normalized);
    if (user) {
      const { data: profile, error: profileError } = await service
        .from("agency_admin_profiles")
        .select("role, is_active, env_lane")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileError) {
        console.error("[admin-recovery] eligibility_profile_lookup_failed", {
          code: profileError.code,
          hint:
            profileError.code === "42501"
              ? "service_role lacks SELECT on agency_admin_profiles; apply agency-admin-recovery-eligibility-rpc.sql"
              : undefined,
        });
        return false;
      }

      if (!isAgencyAdminRecoveryRole(profile?.role) || profile.is_active === false) {
        return false;
      }
      return adminProfileMatchesDeploymentLane(
        (profile as { env_lane?: string | null }).env_lane,
      );
    }

    if (data.users.length < perPage) return false;
    page++;
  }
  return false;
}