/**
 * Agency admin Auth/API E2E against local QA stack (no production).
 * Requires: .env.agency-qa.local, gateway :54321, Next on QA_BASE_URL (default 3011).
 */
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.agency-qa.local");
if (!existsSync(envPath)) {
  console.log("PR74_ADMIN_E2E_SKIP missing .env.agency-qa.local (run agency-admin-qa-stack.mjs)");
  process.exit(0);
}
for (const line of readFileSync(envPath, "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2].trim();
}

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3011";
const adminEmail = process.env.QA_ADMIN_EMAIL;
const managerEmail = process.env.QA_MANAGER_EMAIL;
const password = process.env.QA_PASSWORD;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function login(email, passwordValue) {
  const res = await fetch(`${BASE}/api/admin/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: passwordValue }),
    redirect: "manual",
  });
  return { status: res.status, cookies: res.headers.getSetCookie?.() ?? [], json: await res.json() };
}

async function get(path, cookie) {
  const res = await fetch(`${BASE}${path}`, { headers: { cookie } });
  return { status: res.status, json: await res.json() };
}

async function patch(path, body, cookie) {
  const res = await fetch(`${BASE}${path}`, {
    method: "PATCH",
    headers: {
      cookie,
      "Content-Type": "application/json",
      "x-adwrks-admin-action": "1",
      origin: BASE.replace(/\/$/, ""),
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json() };
}

try {
  const bad = await login(adminEmail, "wrong-password-xyz");
  assert(bad.status === 401, "wrong_password_401");

  const ok = await login(adminEmail, password);
  assert(ok.status === 200 && ok.json.ok, "admin_login_ok");
  const cookie = ok.cookies.map((c) => c.split(";")[0]).join("; ");
  assert(cookie.length > 10, "session_cookie");

  const dash = await get("/api/admin/dashboard/", cookie);
  assert(dash.status === 200 && dash.json.ok, "dashboard_ok");

  const leads = await get("/api/admin/leads/?page=1", cookie);
  assert(leads.status === 200 && leads.json.ok && leads.json.leads.length >= 2, "leads_list");

  const mgr = await login(managerEmail, password);
  const mgrCookie = mgr.cookies.map((c) => c.split(";")[0]).join("; ");
  const patchDenied = await patch("/api/admin/leads/", { leadId: leads.json.leads[0].lead_id, status: "won" }, mgrCookie);
  assert(patchDenied.status === 403 || patchDenied.json.ok === false, "manager_patch_denied");

  const noCsrf = await fetch(`${BASE}/api/admin/leads/`, {
    method: "PATCH",
    headers: { cookie, "Content-Type": "application/json" },
    body: JSON.stringify({ leadId: leads.json.leads[0].lead_id, status: "contacted" }),
  });
  assert(noCsrf.status === 403, "csrf_required");

  const anon = await get("/api/admin/leads/", "");
  assert(anon.status === 401, "anon_401");

  console.log("PR74_ADMIN_E2E_OK");
} catch (e) {
  console.error("PR74_ADMIN_E2E_FAIL", e);
  process.exit(1);
}