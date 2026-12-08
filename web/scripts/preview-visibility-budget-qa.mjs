/**
 * Preview budget QA without paid APIs — Supabase RPC + env gates only.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

if (!process.env.SUPABASE_URL?.trim()) {
  console.log("PREVIEW_BUDGET_QA_SKIP missing SUPABASE_URL");
  process.exit(0);
}

const verify = spawnSync(process.execPath, [path.join(dir, "verify-supabase-visibility-target.mjs")], {
  encoding: "utf8",
});
if (verify.status !== 0) {
  console.error("PREVIEW_BUDGET_QA_FAIL supabase_target");
  process.exit(1);
}

if (process.env.VISIBILITY_BUDGET_STORE?.trim() !== "supabase") {
  console.error("PREVIEW_BUDGET_QA_FAIL expected VISIBILITY_BUDGET_STORE=supabase");
  process.exit(1);
}

if (process.env.VISIBILITY_BUDGET_ENFORCE?.trim().toLowerCase() !== "on") {
  console.error("PREVIEW_BUDGET_QA_FAIL expected VISIBILITY_BUDGET_ENFORCE=on");
  process.exit(1);
}

const post = spawnSync(process.execPath, [path.join(dir, "verify-visibility-supabase-postapply.mjs")], {
  stdio: "inherit",
  env: process.env,
});
if (post.status !== 0) process.exit(post.status ?? 1);

if ((process.env.SEARCH_VISIBILITY_PROVIDER ?? "").toLowerCase().includes("scrapingdog")) {
  console.error("PREVIEW_BUDGET_QA_FAIL scrapingdog_not_allowed");
  process.exit(1);
}

console.log("PREVIEW_BUDGET_QA_OK");