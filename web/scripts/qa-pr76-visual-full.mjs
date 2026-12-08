/**
 * PR #76 — full visual QA (viewports, contrast, layout, filled state screenshots).
 * QA_BASE_URL=http://127.0.0.1:3458 node scripts/qa-pr76-visual-full.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const OUT = path.join(process.cwd(), "..", "migration-audit", "site-check", "pr76-screenshots");

const WIDTHS = [1440, 1280, 1024, 768, 390];

const TOOLS = [
  {
    id: "website-cost",
    pathHe: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%A2%D7%9C%D7%95%D7%AA-%D7%91%D7%A0%D7%99%D7%99%D7%AA-%D7%90%D7%AA%D7%A8/",
    pathEn: "/en/tools/website-cost-calculator/",
    marker: "pro-calc-site-types",
    fill: async (page, locale) => {
      await page.locator(".pro-calc-site-card").first().click();
    },
  },
  {
    id: "roas",
    pathHe: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roas/",
    pathEn: "/en/tools/roas-calculator/",
    marker: "pro-calc",
    fill: async (page) => {
      await page.locator(".pro-calc-input").nth(0).fill("1000");
      await page.locator(".pro-calc-input").nth(1).fill("4000");
    },
  },
  {
    id: "cpl",
    pathHe: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%A2%D7%9C%D7%95%D7%AA-%D7%9C%D7%99%D7%93/",
    pathEn: "/en/tools/cpl-calculator/",
    marker: "pro-calc",
    fill: async (page) => {
      await page.locator(".pro-calc-input").nth(0).fill("5000");
      await page.locator(".pro-calc-input").nth(1).fill("100");
    },
  },
  {
    id: "budget",
    pathHe: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%AA%D7%A7%D7%A6%D7%99%D7%91-%D7%A4%D7%A8%D7%A1%D7%95%D7%9D/",
    pathEn: "/en/tools/advertising-budget-calculator/",
    marker: "pro-calc",
    fill: async (page) => {
      await page.locator(".pro-calc-input").nth(0).fill("50");
      await page.locator(".pro-calc-input").nth(1).fill("80");
      await page.locator(".pro-calc-input").nth(2).fill("20");
    },
  },
];

function parseRgb(css) {
  if (!css || css === "transparent") return null;
  const m = css.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/** Resolve any computed color to rgb() via the browser (handles oklch, etc.). */
async function rgbPair(page, fgSel, bgSel) {
  return page.evaluate(
    ({ fgSel, bgSel }) => {
      function toRgb(css) {
        if (!css || css === "transparent") return null;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 1, 1);
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
        return [r, g, b];
      }
      const fgEl = document.querySelector(fgSel);
      const bgEl = bgSel ? document.querySelector(bgSel) : fgEl?.parentElement;
      if (!fgEl || !bgEl) return { fg: null, bg: null };
      return {
        fg: toRgb(getComputedStyle(fgEl).color),
        bg: toRgb(getComputedStyle(bgEl).backgroundColor),
      };
    },
    { fgSel, bgSel },
  );
}

function luminance([r, g, b]) {
  const s = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
}

function contrast(fg, bg) {
  const L1 = luminance(fg);
  const L2 = luminance(bg);
  const hi = Math.max(L1, L2);
  const lo = Math.min(L1, L2);
  return (hi + 0.05) / (lo + 0.05);
}

const failures = [];
const contrastLog = [];

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

for (const tool of TOOLS) {
  for (const locale of ["he", "en"]) {
    const urlPath = locale === "he" ? tool.pathHe : tool.pathEn;
    for (const width of WIDTHS) {
      const context = await browser.newContext({
        viewport: { width, height: width <= 390 ? 844 : 900 },
        locale: locale === "en" ? "en-US" : "he-IL",
      });
      const page = await context.newPage();
      const name = `${tool.id}-${locale}-${width}`;
      try {
        await page.goto(`${BASE}${urlPath}`, { waitUntil: "networkidle", timeout: 60000 });
        const cookie = page.getByRole("button", { name: /מאשר|Accept|confirm/i });
        if (await cookie.count()) await cookie.first().click({ timeout: 2000 }).catch(() => {});

        const horiz = await page.evaluate(() => {
          const root = document.querySelector(".tool-page--pro-calculator");
          if (!root) return false;
          return root.scrollWidth > root.clientWidth + 2;
        });
        if (horiz) failures.push(`${name}: horizontal scroll in tool shell`);

        const markerOk = await page.locator(`.${tool.marker.split(" ")[0]}`).count();
        if (!markerOk) failures.push(`${name}: missing ${tool.marker}`);

        const labelSel =
          tool.id === "website-cost" ? ".pro-calc-site-card-title" : ".pro-calc-field-label";
        const labelBgSel =
          tool.id === "website-cost" ? ".pro-calc-site-card" : ".pro-calc-form-panel";
        const inputSel = tool.id === "website-cost" ? ".pro-calc-scope-title" : ".pro-calc-input";

        const contrastRows = [];
        for (const [fgSel, bgSel, key] of [
          [labelSel, labelBgSel, "label"],
          [inputSel, ".pro-calc-form-panel", "body"],
        ]) {
          const pair = await rgbPair(page, fgSel, bgSel);
          if (pair.fg && pair.bg) {
            const ratio = contrast(pair.fg, pair.bg);
            contrastRows.push({ key, ratio: Number(ratio.toFixed(2)) });
            if (ratio < 4.5) failures.push(`${name}: contrast ${key} ${ratio.toFixed(2)}`);
          }
        }
        const kpiOnPanel = await page.evaluate(() => {
          const hero = document.querySelector(".pro-calc-kpi-hero-value");
          const title = document.querySelector(".pro-calc-results-title");
          const el = hero ?? title;
          if (!el) return null;
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 1;
          const ctx = canvas.getContext("2d");
          if (!ctx) return null;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, 1, 1);
          ctx.fillStyle = getComputedStyle(el).color;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
          return [r, g, b];
        });
        if (kpiOnPanel) {
          const panelBase = [15, 39, 68];
          const ratio = contrast(kpiOnPanel, panelBase);
          contrastRows.push({ key: "kpi-on-panel", ratio: Number(ratio.toFixed(2)) });
          if (ratio < 4.5) failures.push(`${name}: contrast kpi-on-panel ${ratio.toFixed(2)}`);
        }
        if (width === 1440) contrastLog.push({ name, rows: contrastRows });

        const dir = await page.locator(".tool-page--pro-calculator").getAttribute("dir");
        const expectedDir = locale === "he" ? "rtl" : "ltr";
        if (dir !== expectedDir) failures.push(`${name}: dir ${dir} expected ${expectedDir}`);

        await page.screenshot({
          path: path.join(OUT, `${name}-empty.png`),
          fullPage: false,
        });

        await tool.fill(page, locale);
        await page.waitForTimeout(300);
        await page.screenshot({
          path: path.join(OUT, `${name}-filled.png`),
          fullPage: false,
        });

        if (width === 1280) {
          await page.keyboard.press("Tab");
          const focusVisible = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el || el === document.body) return false;
            const o = getComputedStyle(el).outlineWidth;
            const b = getComputedStyle(el).boxShadow;
            return o !== "0px" || b !== "none";
          });
          if (!focusVisible) failures.push(`${name}: keyboard focus not visible after Tab`);
        }

        console.log("OK", name);
      } catch (e) {
        failures.push(`${name}: ${e.message}`);
        console.error("ERR", name, e.message);
      }
      await context.close();
    }
  }
}

await browser.close();

const reportPath = path.join(OUT, "qa-pr76-visual-report.json");
fs.writeFileSync(
  reportPath,
  JSON.stringify(
    { base: BASE, failures, contrastSamples: contrastLog, widthCount: WIDTHS.length, tools: TOOLS.length },
    null,
    2,
  ),
);

if (failures.length) {
  console.error("PR76_VISUAL_FAIL", failures.length);
  for (const f of failures) console.error(" -", f);
  process.exit(1);
}
console.log("PR76_VISUAL_OK", OUT);