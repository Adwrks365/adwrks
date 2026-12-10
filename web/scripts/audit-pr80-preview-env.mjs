/**
 * Read-only Vercel Preview env audit for PR #80 branch (no secret values).
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJECT = "prj_Dire1pDrvlntJZUJ2mSko54FxnYY";
const BRANCH = "feat/phase-b2-professional-audit-foundation";
const webDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const REQUIRED = [
  "AGENCY_DATA_LANE",
  "AGENCY_LEADS_STORE",
  "SUPABASE_URL",
  "SUPABASE_SECRET_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "AGENCY_ADMIN_PASSWORD_RECOVERY",
  "PROFESSIONAL_AUDIT_BUDGET_STORE",
  "PAGESPEED_API_KEY",
];

const FORBIDDEN_ON = ["PROFESSIONAL_AUDIT_MOCK", "PROFESSIONAL_AUDIT_ALLOW_PAID"];

function pull() {
  return spawnSync(
    "npx",
    ["vercel@latest", "env", "ls", "preview", "--project", PROJECT, "--non-interactive"],
    { encoding: "utf8", cwd: webDir, shell: true },
  );
}

const linked = spawnSync("npx", ["vercel@latest", "link", "--project", PROJECT, "--yes", "--non-interactive"], {
  encoding: "utf8",
  cwd: webDir,
  shell: true,
});

const r = pull();
const text = `${r.stdout || ""}\n${r.stderr || ""}`;
if (r.status !== 0) {
  console.error("VERCEL_ENV_LS_FAIL", text.slice(0, 300));
  process.exit(1);
}

const branchHits = REQUIRED.map((name) => ({
  name,
  present: text.includes(name) && text.includes(BRANCH),
  any: text.includes(name),
}));

console.log("PR80_PREVIEW_ENV_AUDIT", { project: PROJECT, branch: BRANCH, linked: linked.status === 0 });
for (const row of branchHits) {
  console.log(row.name, row.present ? "branch_ok" : row.any ? "global_only" : "MISSING");
}
for (const name of FORBIDDEN_ON) {
  const bad = text.includes(`${name}`) && /=\s*1|true/i.test(text);
  console.log(name, bad ? "CHECK_VALUE_SHOULD_BE_OFF" : "not_listed_or_ok");
}

const legacy = text.includes("PROFESSIONAL_AUDIT_LEGACY_ADVANCE");
console.log("PROFESSIONAL_AUDIT_LEGACY_ADVANCE", legacy ? "present_remove_after_sql" : "absent_ok_for_final_uat");

const anonOnBranch =
  text.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY") &&
  text.includes(BRANCH) &&
  text.split(BRANCH).some((chunk) => chunk.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY") && chunk.length < 4000);
console.log(
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  anonOnBranch ? "branch_ok" : text.includes("NEXT_PUBLIC_SUPABASE_ANON_KEY") ? "wrong_branch_only" : "MISSING",
);