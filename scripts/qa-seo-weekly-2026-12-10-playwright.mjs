/**
 * Desktop + mobile visual smoke for SEO weekly PR #78.
 * Usage: QA_BASE=https://adwrks-git-feat-seo-weekly-2026-12-10-adwrks.vercel.app node scripts/qa-seo-weekly-2026-12-10-playwright.mjs
 */
const { chromium } = await import(new URL("../web/node_modules/playwright/index.mjs", import.meta.url));
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.QA_BASE || "http://localhost:3000";
const OUT = "migration-audit/seo-weekly-2026-12-10-playwright.json";

const PAGES = [
  { id: "wp-price", path: "/כמה-עולה-לבנות-אתר-אינטרנט-בוורדפרס/", snippet: "רוצים לחשב מחיר" },
  { id: "calc", path: "/כמה-עולה-לבנות-אתר-מחירון-מחשבון/", hasCalculator: true },
  { id: "dm-guide", path: "/שיווק-דיגיטלי-לעסקים/", snippet: "רוצים ליישם את המדריך" },
  { id: "gads", path: "/google-ads/", titleIncludes: "פרסום בגוגל לעסקים" },
  { id: "hub", path: "/שירותי-שיווק-דיגיטלי/" },
  {
    id: "speed",
    path: "/בדיקת-מהירות-אתר/",
    hasPageSpeed: true,
    toolCopyPath: "/כלי-בדיקה/בדיקת-מהירות-אתר/",
  },
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function dismissCookies(page) {
  const btn = page.getByRole("button", { name: /מאשר|Accept/i });
  if (await btn.count()) await btn.first().click({ timeout: 3000 }).catch(() => {});
}

async function checkOverflow(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth <= root.clientWidth + 2;
  });
}

const rows = [];

const browser = await chromium.launch();
for (const spec of PAGES) {
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const url = `${BASE}${spec.path}`;
    const issues = [];
    let status = 0;
    try {
      const res = await page.goto(url, { waitUntil: "networkidle", timeout: 90000 });
      status = res?.status() ?? 0;
      if (status !== 200) issues.push(`status ${status}`);
      await dismissCookies(page);
      const noOverflow = await checkOverflow(page);
      if (!noOverflow) issues.push("horizontal overflow");
      if (spec.snippet) {
        const text = await page.locator("body").innerText();
        if (!text.includes(spec.snippet)) issues.push(`missing snippet ${spec.snippet}`);
      }
      if (spec.titleIncludes) {
        const title = await page.title();
        if (!title.includes(spec.titleIncludes)) issues.push(`title: ${title}`);
      }
      if (spec.hasCalculator) {
        try {
          await page
            .locator(".pricing-calculator-root, [data-adwrks-pricing-calculator]")
            .first()
            .waitFor({ timeout: 20000 });
        } catch {
          issues.push("pricing calculator embed missing");
        }
      }
      if (spec.hasPageSpeed) {
        const tool = await page.locator("[data-adwrks-pagespeed-insights], .pagespeed-insights-root").count();
        if (tool < 1) issues.push("pagespeed tool missing");
      }
      if (spec.toolCopyPath) {
        const toolUrl = `${BASE}${spec.toolCopyPath}`;
        const toolRes = await page.goto(toolUrl, { waitUntil: "networkidle", timeout: 90000 });
        if ((toolRes?.status() ?? 0) !== 200) issues.push(`tool hub status ${toolRes?.status()}`);
        try {
          await page.getByText("מה עושים אם הציון נמוך?", { exact: true }).waitFor({ timeout: 15000 });
        } catch {
          issues.push("low-score FAQ missing on tool hub");
        }
        const text = await page.locator("body").innerText();
        if (!text.includes("ציון נמוך לא אומר")) issues.push("score guidance copy missing on tool hub");
        const cta = await page.getByRole("link", { name: /שירותי בניית אתרים|בניית אתרים/ }).count();
        if (cta < 1) issues.push("CTA link missing on tool hub");
        if (!(await checkOverflow(page))) issues.push("horizontal overflow on tool hub");
      }
      const h1 = await page.locator("h1").count();
      if (h1 < 1) issues.push(`h1 count ${h1}`);
    } catch (e) {
      issues.push(String(e.message || e));
    }
    rows.push({
      id: spec.id,
      viewport: vp.name,
      url,
      status,
      ok: issues.length === 0,
      issues,
    });
    await page.close();
  }
}
await browser.close();

const summary = {
  at: new Date().toISOString(),
  base: BASE,
  pass: rows.filter((r) => r.ok).length,
  total: rows.length,
  rows,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
process.exit(summary.pass === summary.total ? 0 : 1);