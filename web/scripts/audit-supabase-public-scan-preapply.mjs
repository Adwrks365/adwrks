/**
 * Pre-apply audit: ADWRKS ref only, no existing public_scan_* mutations to visibility/article_rating.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
spawnSync(process.execPath, [path.join(dir, "verify-supabase-visibility-target.mjs")], {
  stdio: "inherit",
  env: process.env,
});

const EXPECTED_REF = "zdtdypwndphsytdsckto";
const dbUrl = process.env.VISIBILITY_SUPABASE_DB_URL?.trim() || process.env.DATABASE_URL?.trim();
if (!dbUrl) {
  console.error("PUBLIC_SCAN_PREAPPLY missing_db_url (set VISIBILITY_SUPABASE_DB_URL)");
  process.exit(1);
}
if (!dbUrl.includes(EXPECTED_REF)) {
  console.error("PUBLIC_SCAN_PREAPPLY db_url_ref_mismatch", { expectedRef: EXPECTED_REF });
  process.exit(1);
}

const { Client } = await import("pg");
const pg = new Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
await pg.connect();

const publicScan = await pg.query(
  `select table_name from information_schema.tables
   where table_schema = 'public' and table_name like 'public_scan_%' order by 1`,
);
const visibility = await pg.query(
  `select count(*)::int as n from information_schema.tables
   where table_schema = 'public' and table_name like 'visibility_%'`,
);
const rating = await pg.query(
  `select count(*)::int as n from information_schema.tables
   where table_schema = 'public' and table_name like 'article_rating%'`,
);
const conflicts = await pg.query(
  `select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and proname like 'public_scan%' order by 1`,
);

await pg.end();

console.log("PUBLIC_SCAN_PREAPPLY_OK", {
  expectedRef: EXPECTED_REF,
  existingPublicScanTables: publicScan.rows.map((r) => r.table_name),
  visibilityTableCount: visibility.rows[0]?.n,
  articleRatingTableCount: rating.rows[0]?.n,
  existingPublicScanFunctions: conflicts.rows.map((r) => r.proname),
});