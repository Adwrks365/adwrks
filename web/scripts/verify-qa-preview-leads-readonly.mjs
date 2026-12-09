/**
 * Read-only QA lead audit (preview lane). Requires VERIFY_DATABASE_URL + ALLOW_ADWRKS_LIVE_VERIFY=1.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const url = process.env.VERIFY_DATABASE_URL?.trim();
if (!url) {
  console.log("QA_LEADS_VERIFY_SKIP no VERIFY_DATABASE_URL");
  process.exit(0);
}
if (/supabase\.co/i.test(url) && process.env.ALLOW_ADWRKS_LIVE_VERIFY !== "1") {
  console.error("QA_LEADS_VERIFY_BLOCKED set ALLOW_ADWRKS_LIVE_VERIFY=1");
  process.exit(1);
}

const sqlPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "supabase",
  "agency-admin-qa-preview-leads-verify.sql",
);
const sql = readFileSync(sqlPath, "utf8");
const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const res = await client.query(sql);
  console.log("QA_LEADS_VERIFY_OK", JSON.stringify(res[res.length - 1]?.rows ?? res.rows));
} finally {
  await client.end();
}