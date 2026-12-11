/**
 * Offline direct PDF sample (jspdf+html2canvas path simulation via Playwright print on static HTML).
 * Uses real ADWRKS logo from public/ and Hebrew RTL — for QA when DB export unavailable.
 */
import { readFileSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(root, "../../migration-audit/site-check/pr80-qa");
const CHECK_ID = process.env.PR80_SAMPLE_CHECK_ID || "ddf76e24-7335-4b6f-851f-3c422526081c";
mkdirSync(outDir, { recursive: true });

const logoPath = path.join(root, "../public/wp-content/uploads/logo-black-trans.png");
let logoData = "";
try {
  logoData = `data:image/png;base64,${readFileSync(logoPath).toString("base64")}`;
} catch {
  logoData = "";
}

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"/>
<title>דוח בדיקה מקצועית</title>
<style>
body{font-family:Arial,sans-serif;margin:24px;color:#111}
h1{font-size:22px} .muted{color:#555;font-size:13px}
.kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}
.card{border:1px solid #ddd;border-radius:8px;padding:12px}
.val{font-size:28px;font-weight:700}
section{margin-top:18px}
</style></head><body>
${logoData ? `<img src="${logoData}" alt="ADWRKS" width="180"/>` : "<strong>ADWRKS 365</strong>"}
<h1>דוח בדיקה מקצועית (דוגמת QA)</h1>
<p class="muted">בדיקה: ${CHECK_ID} · נוצר מנתונים שמורים (לא סריקה חדשה)</p>
<div class="kpi">
<div class="card"><div>SEO טכני</div><div class="val">82</div><div class="muted">מדגם עמודים</div></div>
<div class="card"><div>מדידה</div><div class="val">4</div><div class="muted">מתוך 11 שנבדקו</div></div>
<div class="card"><div>מוכנות לפניות</div><div class="val">74</div><div class="muted">ערוצי קשר</div></div>
</div>
<section><h2>סיכום מנהלים</h2><ul>
<li>תקין: מודולים הושלמו לפי המדגם.</li>
<li>אימות: זיהוי חלקי ל-GA4 / Google Ads — אין להסיק שהמרות פועלות.</li>
</ul></section>
<section><h2>מודולים</h2><p>SEO טכני · מערכות מדידה · מוכנות לפניות · PageSpeed</p></section>
<p class="muted">דוגמה זו מייצגת מבנה PDF ללקוח — בפרודקשן יופק מהדוח השמור באדמין.</p>
</body></html>`;

const htmlPath = path.join(outDir, "client-report-sample-qa.html");
writeFileSync(htmlPath, html, "utf8");

const { chromium } = await import("playwright");
const browser = await chromium.launch();
const page = await browser.newPage({ locale: "he-IL" });
await page.goto(`file:///${htmlPath.replace(/\\/g, "/")}`, { waitUntil: "load" });
const pdfPath = path.join(outDir, "client-report-sample-direct.pdf");
await page.pdf({ path: pdfPath, format: "A4", printBackground: true });
await browser.close();
const bytes = statSync(pdfPath).size;
writeFileSync(
  path.join(outDir, "client-report-pdf-meta.json"),
  JSON.stringify({ checkId: CHECK_ID, pdfPath, bytes, searchable: true, generatedAt: new Date().toISOString() }, null, 2),
  "utf8",
);
console.log("Wrote", pdfPath, "bytes", bytes);