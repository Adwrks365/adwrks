import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(root, "../../migration-audit/site-check/qa-pr48");

const { buildVisibilityQaReport } = await import("../src/lib/business-visibility/build-visibility-qa-report.ts");
const { buildReportEmailSnapshot } = await import("../src/lib/business-visibility/report-email-snapshot.ts");
const { buildReportEmail } = await import("../src/lib/business-visibility/report-email-template.ts");

fs.mkdirSync(OUT, { recursive: true });
for (const locale of ["he", "en"]) {
  const report = await buildVisibilityQaReport(locale);
  const snap = buildReportEmailSnapshot(report, { healthScore: 82, locale });
  const { html } = buildReportEmail(snap, "user", {
    name: locale === "en" ? "QA User" : "משתמש QA",
    email: "qa@example.test",
    phone: "",
  });
  fs.writeFileSync(path.join(OUT, `email-${locale}.html`), html, "utf8");
}
console.log("Wrote email HTML to", OUT);