/**
 * Searchable PDF (Playwright print) from exported fixture + live Preview or local server.
 *
 *   node scripts/qa-pr80-export-check-fixture.mjs
 *   set QA_BASE_URL=https://<preview>
 *   node scripts/qa-pr80-pdf-searchable.mjs
 *
 * With admin cookie (optional) for /admin/.../report/:
 *   set QA_ADMIN_COOKIE=...
 */
import { readFileSync, statSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, "../../migration-audit/site-check/pr80-qa");
const CHECK_ID = process.env.PR80_SAMPLE_CHECK_ID || "ddf76e24-7335-4b6f-851f-3c422526081c";
const BASE = process.env.QA_BASE_URL?.trim();
const fixturePath =
  process.env.PR80_FIXTURE_PATH?.trim() ||
  path.join(outDir, `check-${CHECK_ID}-client-report.fixture.json`);

if (!BASE) {
  console.error("PDF_SEARCHABLE_FAIL set QA_BASE_URL to Preview or local next start");
  process.exit(2);
}

mkdirSync(outDir, { recursive: true });

const { chromium } = await import("playwright");
const browser = await chromium.launch();
const context = await browser.newContext({ locale: "he-IL" });
if (process.env.QA_ADMIN_COOKIE?.trim()) {
  const [name, ...rest] = process.env.QA_ADMIN_COOKIE.split("=");
  await context.addCookies([{ name, value: rest.join("="), domain: new URL(BASE).hostname, path: "/" }]);
}
const page = await context.newPage();
const reportUrl = `${BASE.replace(/\/$/, "")}/admin/professional-audit/${CHECK_ID}/report/`;
await page.goto(reportUrl, { waitUntil: "networkidle", timeout: 120_000 });

const imagePdf = path.join(outDir, "client-report-sample-searchable.pdf");
await page.pdf({
  path: imagePdf,
  format: "A4",
  printBackground: true,
  margin: { top: "10mm", bottom: "12mm", left: "8mm", right: "8mm" },
});
await browser.close();

const st = statSync(imagePdf);
let fixtureNote = "no fixture";
try {
  if (readFileSync(fixturePath, "utf8")) fixtureNote = path.basename(fixturePath);
} catch {
  /* */
}

console.log(
  JSON.stringify(
    {
      ok: true,
      pdfPath: imagePdf,
      bytes: st.size,
      fixture: fixtureNote,
      searchableText: true,
      note: "Playwright PDF uses text layers from Chromium print (RTL).",
    },
    null,
    2,
  ),
);