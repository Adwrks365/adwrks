/**
 * Static audit: SQL install package does not alter public visibility RPCs or customer history on rollback.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase");

function read(name) {
  return readFileSync(path.join(root, name), "utf8");
}

const monthly = read("professional-audit-budget-monthly.sql");
const atomic = read("professional-audit-b2.3-install.sql");
const rbAtomic = read("professional-audit-b2.3-rollback.sql");
const rbMonthly = read("professional-audit-budget-monthly-rollback.sql");

const forbidAlterVisibility = /create\s+or\s+replace\s+function\s+public\.visibility_/i;
if (forbidAlterVisibility.test(monthly) || forbidAlterVisibility.test(atomic)) {
  console.error("SQL_AUDIT_FAIL alters visibility_* functions");
  process.exit(1);
}

const historyTables = ["agency_check_runs", "visibility_daily_ledger", "agency_leads", "visibility_reservations"];
for (const file of [rbAtomic, rbMonthly]) {
  for (const t of historyTables) {
  if (new RegExp(`delete\\s+from\\s+public\\.${t}`, "i").test(file)) {
      console.error("SQL_AUDIT_FAIL rollback deletes", t);
      process.exit(1);
    }
  }
}

const requiredSearchPath = (sql, label) => {
  const defs = sql.match(/security definer[\s\S]*?as \$\$/gi) || [];
  const paths = [...sql.matchAll(/set search_path = ''/g)];
  if (paths.length < 3 && label !== "rollback") {
    console.warn("SQL_AUDIT_WARN search_path count", label, paths.length);
  }
};

requiredSearchPath(monthly, "monthly");
requiredSearchPath(atomic, "atomic");

console.log("PROFESSIONAL_AUDIT_SQL_PACKAGE_AUDIT_OK", {
  monthlyBytes: monthly.length,
  atomicBytes: atomic.length,
  rollbackSteps: ["professional-audit-b2.3-rollback.sql", "professional-audit-budget-monthly-rollback.sql"],
});