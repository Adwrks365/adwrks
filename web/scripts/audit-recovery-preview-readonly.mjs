/**
 * Read-only recovery eligibility audit (no emails, no recovery sent).
 * Surfaces permission errors — never treats 42501 as "zero profiles".
 */
import { spawnSync } from "node:child_process";

const REF = "zdtdypwndphsytdsckto";

function readToken() {
  if (process.platform === "win32") {
    for (const scope of ["User", "Machine", "Process"]) {
      const r = spawnSync(
        "powershell",
        ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('ADWRKS_SUPABASE_ACCESS_TOKEN','${scope}')`],
        { encoding: "utf8" },
      );
      const v = r.stdout?.trim();
      if (v) return v;
    }
  }
  return process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim() || "";
}

async function main() {
  const mgmt = readToken();
  if (!mgmt) {
    console.error("RECOVERY_AUDIT_BLOCKED missing_ADWRKS_SUPABASE_ACCESS_TOKEN");
    process.exit(2);
  }

  const keysRes = await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys`, {
    headers: { Authorization: `Bearer ${mgmt}`, Accept: "application/json" },
  });
  if (!keysRes.ok) {
    console.error("RECOVERY_AUDIT_FAIL api_keys", keysRes.status);
    process.exit(1);
  }
  const keys = await keysRes.json();
  const serviceKey = keys.find((k) => k.name === "service_role" || k.name === "service_role_key");
  if (!serviceKey?.api_key) {
    console.error("RECOVERY_AUDIT_FAIL no_service_role_key_in_management_api");
    process.exit(1);
  }

  const url = `https://${REF}.supabase.co`;
  const { createClient } = await import("@supabase/supabase-js");
  const admin = createClient(url, serviceKey.api_key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const authCfgRes = await fetch(`https://api.supabase.com/v1/projects/${REF}/config/auth`, {
    headers: { Authorization: `Bearer ${mgmt}`, Accept: "application/json" },
  });
  const cfg = authCfgRes.ok ? await authCfgRes.json() : {};
  const redirectText = String(cfg.uri_allow_list ?? "");
  const redirectEntries = redirectText.split(",").map((s) => s.trim()).filter(Boolean);

  const rpcProbe = await admin.rpc("agency_admin_recovery_eligible_by_email", {
    p_email: "probe-no-send@invalid.local",
    p_deployment_lane: "preview",
  });

  const tableProbe = await admin.from("agency_admin_profiles").select("user_id", { count: "exact", head: true });

  let authUsers = 0;
  let profileLookupsOk = 0;
  let profileLookupsDenied = 0;
  let profileLookupsMissing = 0;
  let previewActive = 0;
  let prodActive = 0;
  const profileErrors = [];

  const { data: userList, error: listErr } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
  if (listErr) {
    console.error("RECOVERY_AUDIT_FAIL listUsers", listErr.message);
    process.exit(1);
  }
  authUsers = userList?.users?.length ?? 0;

  for (const u of userList?.users ?? []) {
    const { data: profile, error: profileError } = await admin
      .from("agency_admin_profiles")
      .select("role,is_active,env_lane")
      .eq("user_id", u.id)
      .maybeSingle();

    if (profileError) {
      profileLookupsDenied += 1;
      if (!profileErrors.some((e) => e.code === profileError.code)) {
        profileErrors.push({ code: profileError.code, message: profileError.message?.slice(0, 120) });
      }
      continue;
    }
    if (!profile?.role || profile.is_active === false) {
      profileLookupsMissing += 1;
      continue;
    }
    profileLookupsOk += 1;
    const lane = profile.env_lane === "preview" ? "preview" : "prod";
    if (lane === "preview") previewActive += 1;
    else prodActive += 1;
  }

  const verdict =
    tableProbe.error?.code === "42501" || profileErrors.some((e) => e.code === "42501")
      ? "service_role_cannot_select_agency_admin_profiles_use_rpc_or_sql_grant"
      : profileLookupsOk > 0
        ? "profiles_readable_via_service_role"
        : profileLookupsMissing > 0 && profileLookupsDenied === 0
          ? "auth_users_exist_without_profiles"
          : "unknown";

  console.log(
    "RECOVERY_PREVIEW_AUDIT_OK",
    JSON.stringify(
      {
        supabase_ref: REF,
        client: "supabase-js service_role (Management API key)",
        table: "public.agency_admin_profiles",
        rls_note:
          "SQL grants SELECT only to authenticated; login uses JWT + agency_profiles_self_read",
        recovery_note:
          "Recovery eligibility must use RPC agency_admin_recovery_eligible_by_email (service_role execute) or service_role table grant",
        rpc_agency_admin_recovery_eligible_by_email: rpcProbe.error
          ? { available: false, code: rpcProbe.error.code, message: rpcProbe.error.message?.slice(0, 120) }
          : { available: true, probe_returns_false_for_fake_email: rpcProbe.data === false },
        agency_admin_profiles_table_probe: tableProbe.error
          ? { ok: false, code: tableProbe.error.code, message: tableProbe.error.message?.slice(0, 120) }
          : { ok: true, count: tableProbe.count },
        auth_users_total: authUsers,
        profile_lookup_ok: profileLookupsOk,
        profile_lookup_missing_or_inactive: profileLookupsMissing,
        profile_lookup_denied: profileLookupsDenied,
        profile_lookup_errors: profileErrors,
        active_preview_lane_profiles_via_service_select: previewActive,
        active_prod_lane_profiles_via_service_select: prodActive,
        redirect_count: redirectEntries.length,
        verdict,
      },
      null,
      2,
    ),
  );

  if (profileLookupsDenied > 0 && profileLookupsOk === 0) {
    console.error("RECOVERY_AUDIT_WARN do_not_interpret_as_zero_profiles_permission_denied");
    process.exit(3);
  }
}

main().catch((e) => {
  console.error("RECOVERY_PREVIEW_AUDIT_FAIL", e.message);
  process.exit(1);
});