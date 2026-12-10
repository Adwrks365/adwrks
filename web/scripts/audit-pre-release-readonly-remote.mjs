/**
 * Pre-release read-only audit — ADWRKS Supabase only (no writes).
 */
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REF = "zdtdypwndphsytdsckto";
const PROD_ADMIN_UID = "d6edcfde-b9bd-470b-b876-7ab1cfad8987";
const dir = path.dirname(fileURLToPath(import.meta.url));

const pre = spawnSync(process.execPath, [path.join(dir, "verify-adwrks-supabase-token.mjs")], {
  stdio: "inherit",
});
if (pre.status !== 0) process.exit(pre.status ?? 1);

function readToken() {
  if (process.platform === "win32") {
    for (const scope of ["User", "Machine", "Process"]) {
      const r = spawnSync(
        "powershell",
        [
          "-NoProfile",
          "-Command",
          `[Environment]::GetEnvironmentVariable('ADWRKS_SUPABASE_ACCESS_TOKEN','${scope}')`,
        ],
        { encoding: "utf8" },
      );
      const v = r.stdout?.trim();
      if (v) return v;
    }
  }
  return process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim() || "";
}

function dbQuery(sql) {
  const token = readToken();
  const tmp = path.join(tmpdir(), `adwrks-pre-release-audit-${Date.now()}.sql`);
  writeFileSync(tmp, sql, "utf8");
  const r = spawnSync(
    "npx",
    ["supabase@latest", "db", "query", `--remote=${REF}`, "--read-only", "--yes", "-f", tmp],
    {
      encoding: "utf8",
      cwd: path.join(dir, ".."),
      env: { ...process.env, SUPABASE_ACCESS_TOKEN: token },
      shell: true,
    },
  );
  try {
    unlinkSync(tmp);
  } catch {
    /* ignore */
  }
  if (r.status !== 0) {
    throw new Error((r.stderr || r.stdout || "query failed").slice(0, 400));
  }
  const raw = (r.stdout || "").trim();
  const i = raw.indexOf("{");
  return i >= 0 ? JSON.parse(raw.slice(i)) : { raw };
}

const mgmt = readToken();
const authCfg = await fetch(`https://api.supabase.com/v1/projects/${REF}/config/auth`, {
  headers: { Authorization: `Bearer ${mgmt}`, Accept: "application/json" },
});
const auth = authCfg.ok ? await authCfg.json() : {};

const profiles = dbQuery(
  `select env_lane, count(*)::int as n from public.agency_admin_profiles where is_active = true and role = 'admin' group by env_lane order by env_lane`,
);

const prodProfile = dbQuery(
  `select count(*)::int as ok from public.agency_admin_profiles where user_id = '${PROD_ADMIN_UID}'::uuid and env_lane = 'prod' and role = 'admin' and is_active = true`,
);

const authUser = dbQuery(
  `select count(*)::int as ok from auth.users where id = '${PROD_ADMIN_UID}'::uuid`,
);

const qaLeft = dbQuery(
  `select count(*)::int as qa_keys from public.agency_leads where idempotency_key like 'qa-pr74-preview-%'`,
);

const rpcMeta = dbQuery(
  `select p.prosecdef, p.proconfig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'agency_admin_recovery_eligible_by_email'`,
);

const rpcGrants = dbQuery(
  `select has_function_privilege('service_role', 'public.agency_admin_recovery_eligible_by_email(text, text)', 'EXECUTE') as svc, has_function_privilege('anon', 'public.agency_admin_recovery_eligible_by_email(text, text)', 'EXECUTE') as anon_exec`,
);

const rls = dbQuery(
  `select relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'agency_admin_profiles'`,
);

const redirects = String(auth.uri_allow_list ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const summary = {
  supabase_ref: REF,
  active_admin_profiles_by_lane: profiles.rows ?? profiles,
  prod_admin_profile_match: prodProfile.rows?.[0] ?? prodProfile,
  auth_user_exists: authUser.rows?.[0] ?? authUser,
  qa_idempotency_keys_remaining: qaLeft.rows?.[0] ?? qaLeft,
  recovery_rpc: {
    present: Boolean(rpcMeta.rows?.[0]?.prosecdef),
    security_definer: rpcMeta.rows?.[0]?.prosecdef === true,
    search_path: rpcMeta.rows?.[0]?.proconfig,
    service_role_execute: rpcGrants.rows?.[0]?.svc === true,
    anon_execute: rpcGrants.rows?.[0]?.anon_exec === true,
  },
  agency_admin_profiles_rls: rls.rows?.[0]?.relrowsecurity === true,
  auth_site_url: auth.site_url ?? null,
  auth_external_email_enabled: auth.external_email_enabled ?? null,
  redirect_url_count: redirects.length,
  redirect_hosts_sample: redirects.map((u) => {
    try {
      return new URL(u).host;
    } catch {
      return u.slice(0, 40);
    }
  }),
};

console.log("PRE_RELEASE_READONLY_AUDIT", JSON.stringify(summary, null, 2));
console.log("PRE_RELEASE_READONLY_AUDIT_OK");