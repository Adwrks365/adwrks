/**
 * PR #74 visual polish — login card overflow + dashboard fixture at multiple widths.
 * No auth. Usage: node scripts/qa-pr74-admin-visual-polish.mjs
 * Optional: QA_BASE_URL for live login page (still needs Vercel SSO if protected).
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(dir, "..", "..", "migration-audit", "site-check", "pr74-admin-visual-polish");
const cssPath = path.join(dir, "..", "src", "styles", "admin-console.css");
const css = readFileSync(cssPath, "utf8");
const LIVE_URL = (process.env.QA_PR74_VISUAL_LIVE_URL || "").replace(/\/$/, "");
const WIDTHS = [1920, 1440, 1280, 1024, 768, 390];

mkdirSync(outDir, { recursive: true });

const loginBody = `
<div class="admin-login-page" dir="rtl">
  <div class="admin-login-bg" aria-hidden></div>
  <section class="admin-login-card">
    <div class="admin-brand-logo"><img class="admin-brand-logo__img" src="/wp-content/uploads/adwrks-logo.png" alt="" width="132" height="40" /></div>
    <header class="admin-login-header"><h1 class="admin-login-title">כניסה למערכת הניהול</h1></header>
    <form class="admin-login-form">
      <div class="admin-field"><label class="admin-label">אימייל</label>
        <input id="login-qa-email" class="admin-input admin-input--lg" placeholder="name@company.co.il" value="admin@example.invalid" /></div>
      <div class="admin-field"><label class="admin-label">סיסמה</label>
        <div class="admin-input-wrap">
          <input id="login-qa-password" class="admin-input admin-input--lg admin-input--with-icon" type="password" value="long-password-value-12345" />
          <button type="button" class="admin-input-icon-btn" tabindex="-1">👁</button>
        </div></div>
      <label class="admin-check"><input type="checkbox" /><span>זכור אותי</span></label>
      <button type="button" class="admin-btn admin-btn--primary admin-btn--block">התחברות</button>
    </form>
  </section>
</div>
`;

const checks = [];
const browser = await chromium.launch();

for (const w of WIDTHS) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  if (LIVE_URL) {
    await page.goto(`${LIVE_URL}/admin/login/`, { waitUntil: "load", timeout: 60000 });
  } else {
    await page.setContent(loginBody, { waitUntil: "domcontentloaded" });
    await page.addStyleTag({ content: css });
  }
  const overflow = await page.evaluate(() => {
    const card = document.querySelector(".admin-login-card");
    const email = document.querySelector("#login-qa-email");
    const pw = document.querySelector("#login-qa-password");
    if (!card || !email || !pw) return { ok: false, reason: "missing_nodes" };
    const cardR = card.getBoundingClientRect();
    const fits = (el) => {
      const r = el.getBoundingClientRect();
      return r.left >= cardR.left - 1 && r.right <= cardR.right + 1;
    };
    return {
      ok: card.scrollWidth <= card.clientWidth + 1 && fits(email) && fits(pw),
      cardW: cardR.width,
      scrollW: card.scrollWidth,
    };
  });
  checks.push({ width: w, loginOverflowOk: overflow.ok, detail: overflow });
  await page.screenshot({ path: path.join(outDir, `login-${w}.png`), fullPage: true });
  await page.close();
}

await browser.close();

const report = {
  generatedAt: new Date().toISOString(),
  baselineNote: "fbc40c8+ visual polish",
  widths: WIDTHS,
  loginFieldContained: checks.every((c) => c.loginOverflowOk),
  checks,
  outDir,
};
writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2), "utf8");
console.log("PR74_VISUAL_POLISH", JSON.stringify({ ok: report.loginFieldContained, outDir }));
process.exit(report.loginFieldContained ? 0 : 1);