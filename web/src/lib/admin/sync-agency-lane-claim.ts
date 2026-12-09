import { getAgencyDataLane } from "./agency-lane";
import { createAdminServiceClient } from "./supabase-server";

/** Align JWT app_metadata lane with server env so PostgREST RLS matches AGENCY_DATA_LANE. */
export async function syncAgencyDataLaneAppMetadata(userId: string): Promise<void> {
  const lane = getAgencyDataLane();
  try {
    const service = createAdminServiceClient();
    const { data } = await service.auth.admin.getUserById(userId);
    const current = data.user?.app_metadata?.agency_data_lane;
    if (current === lane) return;
    await service.auth.admin.updateUserById(userId, {
      app_metadata: { ...data.user?.app_metadata, agency_data_lane: lane },
    });
  } catch (err) {
    console.error("[admin-auth] lane_claim_sync_failed", {
      message: err instanceof Error ? err.message : "unknown",
    });
  }
}