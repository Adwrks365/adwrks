/**
 * Verifies SUPABASE_URL host matches the Adwrks visibility project ref (no secrets printed).
 * Usage: node scripts/verify-supabase-visibility-target.mjs
 */
const EXPECTED_REF = "zdtdypwndphsytdsckto";
const url = process.env.SUPABASE_URL?.trim();
if (!url) {
  console.error("SUPABASE_TARGET_VERIFY missing_env");
  process.exit(1);
}
let host;
try {
  host = new URL(url).hostname;
} catch {
  console.error("SUPABASE_TARGET_VERIFY invalid_url");
  process.exit(1);
}
if (!host.startsWith(`${EXPECTED_REF}.`)) {
  console.error("SUPABASE_TARGET_VERIFY mismatch", { expectedRef: EXPECTED_REF, host });
  process.exit(1);
}
console.log("SUPABASE_TARGET_VERIFY ok", { expectedRef: EXPECTED_REF, host });