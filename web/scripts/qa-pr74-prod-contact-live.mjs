/**
 * One controlled production contact submission via /api/contact/ (no browser → no GA lead_submit).
 * Verifies CRM row read-only on ADWRKS Supabase after after() window.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROD = "https://adwrks.co.il";
const REF = "zdtdypwndphsytdsckto";
const QA_LABEL = "[QA] בדיקת מערכת ניהול ADWRKS";
const dir = path.dirname(fileURLToPath(import.meta.url));

/** Fixed QA phone (not random) — עדכן stamp באימות חוזר בלבד אחרי אישור בעלים + SQL. */
const stamp = process.env.QA_CONTACT_STAMP?.trim() || "pending-owner-sql";
const phone = "0500000199";
const email = `qa-phase-b1-crm-grant-${stamp}@adwrks.test`;

const payload = {
  name: QA_LABEL,
  phone,
  email,
  message: `${QA_LABEL} — פניית בדיקה מבוקדת Phase B1. ניתן למחוק לאחר אישור.`,
  formId: "contact-page",
  privacyConsent: true,
  pageTitle: "יצירת קשר",
  pagePath: "/contact/",
  pageUrl: `${PROD}/contact/`,
};

function computeIdempotencyKey(input) {
  const lane = "prod";
  const day = new Date().toISOString().slice(0, 10);
  const raw = [lane, day, input.phone, input.pagePath ?? "", input.formId, input.toolId ?? "", input.visibilityCheckId ?? ""].join("|");
  return createHash("sha256").update(raw).digest("hex").slice(0, 40);
}

const idempotency = computeIdempotencyKey({
  phone,
  pagePath: payload.pagePath,
  formId: payload.formId,
  toolId: "",
  visibilityCheckId: "",
});

console.log("PROD_CONTACT_LIVE_START", {
  phone,
  email,
  idempotencyPrefix: idempotency.slice(0, 12),
  noBrowserAnalytics: true,
});

const res = await fetch(`${PROD}/api/contact/`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    Referer: `${PROD}/contact/`,
  },
  body: JSON.stringify(payload),
});

const json = await res.json().catch(() => ({}));
if (!res.ok || !json.ok) {
  console.error("PROD_CONTACT_LIVE_FAIL", res.status, json);
  process.exit(1);
}
console.log("PROD_CONTACT_API_OK", { status: res.status, message: json.message });

console.log("PROD_CONTACT_WAIT_AFTER", { seconds: 18 });
await new Promise((r) => setTimeout(r, 18_000));

const pre = spawnSync(process.execPath, [path.join(dir, "verify-adwrks-supabase-token.mjs")], {
  stdio: "inherit",
});
if (pre.status !== 0) process.exit(pre.status ?? 1);

function readToken() {
  if (process.platform === "win32") {
    for (const scope of ["User", "Machine", "Process"]) {
      const r = spawnSync(
        "powershell",
        ["-NoProfile", "-Command", `[Environment]::GetEnvironmentVariable('ADWRKS_SUPABASE_ACCESS_TOKEN','${scope}')`],
        { encoding: "utf8" },
      );
      const v = r.stdout?.trim();
      if (v) return v;
    }
  }
  return process.env.ADWRKS_SUPABASE_ACCESS_TOKEN?.trim() || "";
}

const token = readToken();
const sql = `
select lead_id, full_name, status, data_lane, form_id, source_label, marketing_source, page_path,
       idempotency_key, created_at,
       (select count(*)::int from public.agency_leads l2 where l2.idempotency_key = '${idempotency}') as dup_count
from public.agency_leads
where idempotency_key = '${idempotency}'
limit 1;
`;

const tmp = path.join(process.env.TEMP || "/tmp", `prod-contact-verify-${Date.now()}.sql`);
import fs from "node:fs";
fs.writeFileSync(tmp, sql, "utf8");
const q = spawnSync(
  "npx",
  ["supabase@latest", "db", "query", `--remote=${REF}`, "--read-only", "--yes", "-f", tmp],
  {
    encoding: "utf8",
    cwd: path.join(dir, ".."),
    env: { ...process.env, SUPABASE_ACCESS_TOKEN: token },
    shell: true,
  },
);
try {
  fs.unlinkSync(tmp);
} catch {
  /* ignore */
}

if (q.status !== 0) {
  console.error("PROD_CONTACT_CRM_VERIFY_FAIL", (q.stderr || q.stdout || "").slice(0, 500));
  process.exit(1);
}

const out = (q.stdout || "").trim();
console.log("PROD_CONTACT_CRM_QUERY_OUTPUT_BEGIN");
console.log(out);
console.log("PROD_CONTACT_CRM_QUERY_OUTPUT_END");

let leadId = null;
try {
  const i = out.indexOf("{");
  const parsed = JSON.parse(out.slice(i));
  const leadRow = parsed.rows?.[0];
  leadId = leadRow?.lead_id ?? null;
  const dup = leadRow?.dup_count;
  if (dup !== 1) {
    console.error("PROD_CONTACT_DUP_EXPECT_1", dup);
    process.exit(1);
  }
  if (!leadId) {
    console.error("PROD_CONTACT_CRM_ROW_MISSING");
    process.exit(1);
  }
  if (leadRow.data_lane !== "prod" || leadRow.status !== "new") {
    console.error("PROD_CONTACT_CRM_SHAPE_FAIL", leadRow);
    process.exit(1);
  }
} catch (e) {
  console.error("PROD_CONTACT_PARSE_FAIL", e);
  process.exit(1);
}

console.log("PROD_CONTACT_LIVE_OK", {
  lead_id: leadId,
  idempotency_key: idempotency,
  resend: "API accepted — verify inbox separately (not asserted here)",
  conversionsFired: false,
});