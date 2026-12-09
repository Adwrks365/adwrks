/**
 * PR #74 admin UI screenshots (login + dashboard fixture). No auth required.
 * Usage: QA_BASE_URL=http://127.0.0.1:3010 node scripts/qa-pr74-admin-ui-screenshots.mjs
 */
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(dir, "..", "..", "migration-audit", "site-check", "pr74-admin-ui");
const css = readFileSync(path.join(dir, "..", "src", "styles", "admin-console.css"), "utf8");
const BASE = (process.env.QA_BASE_URL || "http://127.0.0.1:3010").replace(/\/$/, "");

mkdirSync(outDir, { recursive: true });

const dashboardFixture = `
<div class="admin-app" dir="rtl">
  <header class="admin-topbar">
    <div class="admin-topbar-start">
      <div class="admin-topbar-brand">
        <span class="admin-topbar-logo">ADWRKS <span class="admin-topbar-logo-accent">365</span></span>
        <span class="admin-topbar-screen">סקירה כללית<span class="admin-topbar-screen-sub">מערכת הניהול</span></span>
      </div>
    </div>
    <div class="admin-topbar-user">
      <span class="admin-topbar-user-name">Preview UAT</span>
      <span class="admin-topbar-role">מנהל מערכת</span>
    </div>
  </header>
  <div class="admin-layout">
    <aside class="admin-sidebar" style="display:flex">
      <p class="admin-sidebar-label">ניווט</p>
      <nav class="admin-nav">
        <a class="admin-nav-link is-active" href="#">סקירה כללית</a>
        <a class="admin-nav-link" href="#">ניהול פניות</a>
        <a class="admin-nav-link" href="#">היסטוריית בדיקות</a>
      </nav>
    </aside>
    <main class="admin-main">
      <div class="admin-main-inner">
        <div class="admin-page">
          <header class="admin-page-header">
            <h1 class="admin-h1">סקירה כללית</h1>
            <p class="admin-lead">מבט מהיר על פניות, סטטוסים ומקורות — מסונן לפי סביבת העבודה הנוכחית.</p>
          </header>
          <div class="admin-panel">
            <div class="admin-empty-state">
              <span class="admin-empty-state__icon" aria-hidden>
                <svg viewBox="0 0 24 24" width="40" height="40"><path d="M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm2 0 2 5h8l2-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>
              </span>
              <h2 class="admin-empty-state__title">אין פניות שמורות עדיין</h2>
              <p class="admin-empty-state__text">כאשר טפסי יצירת קשר יישמרו בסביבת Preview — יופיעו כאן כרטיסי KPI וסיכומים.</p>
              <div class="admin-empty-state__action"><a class="admin-btn admin-btn--primary" href="#">לניהול פניות</a></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</div>
`;

const browser = await chromium.launch();
try {
  for (const { name, width, height } of [
    { name: "login-desktop", width: 1280, height: 900 },
    { name: "login-mobile", width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${BASE}/admin/login/`, { waitUntil: "networkidle", timeout: 60_000 });
    await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
    await page.close();
  }

  for (const { name, width, height } of [
    { name: "dashboard-desktop", width: 1280, height: 900 },
    { name: "dashboard-mobile", width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(`<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"/></head><body>${dashboardFixture}</body></html>`);
    await page.addStyleTag({ content: css });
    await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}

console.log("PR74_ADMIN_UI_SCREENSHOTS_OK", outDir);