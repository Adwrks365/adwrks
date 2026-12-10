/**
 * Unauthenticated admin API checks (no credentials).
 * QA_BASE_URL defaults to local prod server.
 */
const BASE = (process.env.QA_BASE_URL || "http://127.0.0.1:3458").replace(/\/$/, "");

async function expectStatus(path, method, status) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: method === "PATCH" ? { "Content-Type": "application/json" } : undefined,
    body:
      method === "PATCH"
        ? JSON.stringify({ leadId: "00000000-0000-4000-8000-000000000099", status: "won" })
        : undefined,
  });
  if (res.status !== status) {
    console.error("ADMIN_UNAUTH_FAIL", path, res.status, "expected", status);
    process.exit(1);
  }
  console.log("OK", path, status);
}

await expectStatus("/api/admin/leads/", "GET", 401);
await expectStatus("/api/admin/dashboard/", "GET", 401);
await expectStatus("/api/admin/leads/", "PATCH", 401);
console.log("ADMIN_API_UNAUTH_OK");