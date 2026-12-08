/**
 * Preview budget QA without paid APIs — Supabase RPC via CLI + optional local env check.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

const rpc = spawnSync(process.execPath, [path.join(dir, "verify-supabase-rpc-via-cli.mjs")], {
  stdio: "inherit",
});
if (rpc.status !== 0) process.exit(rpc.status ?? 1);

if (process.env.SUPABASE_URL?.trim()) {
  const verify = spawnSync(process.execPath, [path.join(dir, "verify-supabase-visibility-target.mjs")], {
    stdio: "inherit",
    env: process.env,
  });
  if (verify.status !== 0) process.exit(verify.status ?? 1);

  if (process.env.VISIBILITY_BUDGET_STORE?.trim() !== "supabase") {
    console.error("PREVIEW_BUDGET_QA_FAIL expected VISIBILITY_BUDGET_STORE=supabase");
    process.exit(1);
  }
  if (process.env.VISIBILITY_BUDGET_ENFORCE?.trim().toLowerCase() !== "on") {
    console.error("PREVIEW_BUDGET_QA_FAIL expected VISIBILITY_BUDGET_ENFORCE=on");
    process.exit(1);
  }
} else {
  console.log("PREVIEW_BUDGET_QA_NOTE local SUPABASE_URL unset; Preview env assumed via Vercel dashboard");
}

if ((process.env.SEARCH_VISIBILITY_PROVIDER ?? "").toLowerCase().includes("scrapingdog")) {
  console.error("PREVIEW_BUDGET_QA_FAIL scrapingdog_not_allowed");
  process.exit(1);
}

console.log("PREVIEW_BUDGET_QA_OK");