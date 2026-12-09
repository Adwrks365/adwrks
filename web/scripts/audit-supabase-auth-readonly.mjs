/**
 * Read-only Supabase Auth config for ADWRKS (no secrets printed).
 * Uses ADWRKS_SUPABASE_ACCESS_TOKEN → Management API.
 */
import { spawnSync } from "node:child_process";

const PROJECT_REF = "zdtdypwndphsytdsckto";

function readWindowsEnv(name) {
  if (process.platform !== "win32") return process.env[name]?.trim() || "";
  for (const scope of ["User", "Machine", "Process"]) {
    const r = spawnSync(
      "powershell",
      ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('${name}','${scope}')`],
      { encoding: "utf8" },
    );
    const v = r.stdout?.trim();
    if (v) return v;
  }
  return "";
}

const token =
  readWindowsEnv("ADWRKS_SUPABASE_ACCESS_TOKEN") || process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim();
if (!token) {
  console.error("AUTH_AUDIT_BLOCKED missing_ADWRKS_SUPABASE_ACCESS_TOKEN");
  process.exit(2);
}

function redactUrls(list) {
  if (!Array.isArray(list)) return [];
  return list.map((u) => (typeof u === "string" ? u : String(u)));
}

async function main() {
  const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/config/auth`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
  });
  if (!res.ok) {
    const body = (await res.text()).slice(0, 300);
    console.error("AUTH_AUDIT_FAIL", res.status, body);
    process.exit(1);
  }
  const cfg = await res.json();
  const report = {
    site_url: cfg.site_url ?? cfg.SITE_URL ?? null,
    uri_allow_list: redactUrls(cfg.uri_allow_list ?? cfg.additional_redirect_urls ?? []),
    mailer_autoconfirm: cfg.mailer_autoconfirm ?? null,
    smtp_admin_email_set: Boolean(cfg.smtp_admin_email || cfg.admin_email),
    smtp_host_set: Boolean(cfg.smtp_host),
    smtp_user_set: Boolean(cfg.smtp_user),
    external_email_enabled: cfg.external_email_enabled ?? null,
    mailer_secure_email_change_enabled: cfg.mailer_secure_email_change_enabled ?? null,
    password_hibp_enabled: cfg.password_hibp_enabled ?? null,
  };
  console.log("AUTH_AUDIT_READONLY_OK", JSON.stringify(report, null, 2));
}

main().catch((e) => {
  console.error("AUTH_AUDIT_FAIL", e.message);
  process.exit(1);
});