/**
 * Generate sample client-report PDF via Playwright (Print to PDF).
 * Prereq: QA_BASE_URL serving built app with admin session cookie optional.
 * Usage: QA_BASE_URL=http://127.0.0.1:3000 node scripts/qa-pr80-client-report-pdf.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const CHECK_ID = process.env.PR80_SAMPLE_CHECK_ID;
const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../migration-audit/site-check/pr80-qa");

if (!CHECK_ID) {
  console.log("Set PR80_SAMPLE_CHECK_ID to an existing preview check run UUID.");
  process.exit(0);
}

const { chromium } = await import("playwright");
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ locale: "he-IL" });
await page.goto(`${BASE}/admin/professional-audit/${CHECK_ID}/report/`, { waitUntil: "networkidle" });
const pdfPath = path.join(outDir, "client-report-sample.pdf");
await page.pdf({
  path: pdfPath,
  format: "A4",
  printBackground: true,
  margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" },
});
await browser.close();
await writeFile(
  path.join(outDir, "client-report-pdf-meta.json"),
  JSON.stringify({ generatedAt: new Date().toISOString(), base: BASE, checkId: CHECK_ID, pdfPath }, null, 2),
  "utf8",
);
console.log("Wrote", pdfPath);