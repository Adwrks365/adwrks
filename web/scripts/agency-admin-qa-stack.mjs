/**
 * Start isolated agency-admin QA Docker stack, apply Phase B1 SQL, seed fictional data.
 * No production Supabase. Credentials emitted to stdout for same-run QA only.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const compose = path.join(root, "docker", "agency-admin-qa.compose.yml");
const sqlPath = path.join(root, "supabase", "agency-admin-phase-b1.sql");

const JWT_SECRET = "super-secret-jwt-token-with-at-least-32-characters-long";
const ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0";
const SERVICE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU";

const QA_PASS = `Qa-${crypto.randomBytes(6).toString("hex")}!9`;

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", stdio: opts.silent ? "pipe" : "inherit", ...opts });
  if (r.status !== 0) {
    console.error(r.stderr || r.stdout);
    process.exit(r.status ?? 1);
  }
  return r;
}

async function alignAuthAdminPassword() {
  const r = spawnSync(
    "docker",
    [
      "exec",
      "-e",
      "PGPASSWORD=postgres",
      "adwrks-agency-qa-db",
      "psql",
      "-h",
      "localhost",
      "-U",
      "supabase_admin",
      "-d",
      "postgres",
      "-c",
      "ALTER USER supabase_auth_admin WITH PASSWORD 'postgres';",
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error(r.stderr || "align_auth_password_failed");
}

async function waitPg() {
  for (let i = 0; i < 30; i++) {
    const r = spawnSync(
      "docker",
      ["exec", "adwrks-agency-qa-db", "pg_isready", "-U", "postgres"],
      { encoding: "utf8" },
    );
    if (r.status === 0) return;
    spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 2"], { stdio: "ignore" });
  }
  throw new Error("postgres_not_ready");
}

async function pgQuery(sql) {
  const r = spawnSync(
    "docker",
    ["exec", "-i", "adwrks-agency-qa-db", "psql", "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1"],
    { input: sql, encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error(r.stderr || "psql_failed");
}

async function main() {
  if (process.env.AGENCY_QA_RESET === "1") {
    run("docker", ["compose", "-f", compose, "down", "-v"]);
  }
  run("docker", ["compose", "-f", compose, "up", "-d", "db"]);
  await waitPg();
  await alignAuthAdminPassword();
  run("docker", ["compose", "-f", compose, "up", "-d", "auth", "rest"]);
  for (let i = 0; i < 20; i++) {
    const ping = await fetch("http://127.0.0.1:9998/health").catch(() => null);
    if (ping?.ok) break;
    spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 2"], { stdio: "ignore" });
  }

  await pgQuery(readFileSync(sqlPath, "utf8"));
  await pgQuery("grant usage on schema public to anon, authenticated, service_role");
  await pgQuery("NOTIFY pgrst, 'reload schema'");

  const users = [
    { email: "qa-admin-prod@qa.adwrks.invalid", role: "admin", lane: "prod", name: "QA Admin Prod" },
    { email: "qa-manager-prod@qa.adwrks.invalid", role: "manager", lane: "prod", name: "QA Manager Prod" },
    { email: "qa-admin-preview@qa.adwrks.invalid", role: "admin", lane: "preview", name: "QA Admin Preview" },
    { email: "qa-disabled@qa.adwrks.invalid", role: "manager", lane: "prod", name: "QA Disabled", active: false },
  ];

  const created = [];
  for (const u of users) {
    const res = await fetch("http://127.0.0.1:9998/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: u.email, password: QA_PASS }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`gotrue_signup_failed ${u.email} ${body}`);
    }
    const json = await res.json();
    const userId = json.id ?? json.user?.id;
    if (!userId) throw new Error("gotrue_signup_missing_id");
    created.push({ ...u, id: userId });
    await pgQuery(
      `insert into public.agency_admin_profiles (user_id, role, display_name, is_active, env_lane)
       values ('${userId}', '${u.role}', '${u.name}', ${u.active !== false}, '${u.lane}')
       on conflict (user_id) do update set role = excluded.role, is_active = excluded.is_active, env_lane = excluded.env_lane`,
    );
  }

  await pgQuery(`
    insert into public.agency_leads (lead_id, full_name, phone, email, source_label, form_id, tool_id, data_lane, status, marketing_source, notes)
    values
      ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaa0001', '[QA] יוסי כהן', '050-1111111', 'qa1@example.invalid', 'contact-page', 'contact-page', null, 'prod', 'new', 'לא ידוע', 'הערת QA'),
      ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbb0002', '[QA] מיה לוי', '050-2222222', 'qa2@example.invalid', 'site-check', 'site-check', 'visibility_check', 'prod', 'in_progress', 'google / cpc', null),
      ('cccccccc-cccc-4ccc-8ccc-cccccccc0003', '[QA] Preview Lead', '050-3333333', 'qa3@example.invalid', 'homepage-contact', 'homepage-contact', null, 'preview', 'new', 'לא ידוע', null)
    on conflict (lead_id) do nothing`);

  run("docker", ["restart", "adwrks-agency-qa-rest"], { silent: true });
  spawnSync("powershell", ["-Command", "Start-Sleep -Seconds 3"], { stdio: "ignore" });

  await pgQuery(`
    insert into public.agency_check_runs (check_id, tool_id, data_lane, website_url, status, locale)
    values ('dddddddd-dddd-4ddd-8ddd-dddddddddd04', 'visibility_check', 'prod', 'https://qa.invalid', 'completed', 'he')
    on conflict (check_id) do nothing`);

  const envFile = path.join(root, ".env.agency-qa.local");
  const envBody = `# Generated ${new Date().toISOString()} — local QA only, gitignored
SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_SERVICE_ROLE_KEY=${SERVICE_KEY}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${ANON_KEY}
AGENCY_LEADS_STORE=supabase
AGENCY_DATA_LANE=prod
# Local QA only — never set on Vercel Preview/Production
QA_ADMIN_EMAIL=${users[0].email}
QA_MANAGER_EMAIL=${users[1].email}
QA_PREVIEW_ADMIN_EMAIL=${users[2].email}
QA_PASSWORD=${QA_PASS}
`;
  writeFileSync(envFile, envBody, "utf8");

  console.log("AGENCY_QA_STACK_OK");
  console.log(JSON.stringify({ envFile, passwordOneTime: QA_PASS, users: created.map((u) => u.email) }));
}

main().catch((e) => {
  console.error("AGENCY_QA_STACK_FAIL", e);
  process.exit(1);
});