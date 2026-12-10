/**
 * Playwright screenshots — admin after login (fictional [QA] data only).
 */
import { chromium } from "playwright";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "..", "migration-audit", "site-check", "screenshots-pr74-logged-in");
const envPath = path.join(root, ".env.agency-qa.local");
if (!existsSync(envPath)) {
  console.log("PR74_ADMIN_VISUAL_SKIP missing .env.agency-qa.local");
  process.exit(0);
}
for (const line of readFileSync(envPath, "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) process.env[m[1]] = m[2].trim();
}

mkdirSync(outDir, { recursive: true });
const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3011";
const widths = [1440, 1280, 1024, 768, 390];

async function login(page) {
  await page.goto(`${BASE}/admin/login/`, { waitUntil: "networkidle" });
  await page.getByLabel(/אימייל/i).fill(process.env.QA_ADMIN_EMAIL);
  await page.getByLabel(/סיסמה/i).fill(process.env.QA_PASSWORD);
  await page.getByRole("button", { name: /התחברות/i }).click();
  await page.waitForURL(/\/admin\/?$/, { timeout: 20000 });
}

const browser = await chromium.launch();
const context = await browser.newContext({ locale: "he-IL" });
const page = await context.newPage();

await login(page);
for (const w of widths) {
  await page.setViewportSize({ width: w, height: Math.min(900, w) });
  await page.goto(`${BASE}/admin/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(outDir, `dashboard-${w}.png`), fullPage: true });
  await page.goto(`${BASE}/admin/leads/`, { waitUntil: "networkidle" });
  await page.screenshot({ path: path.join(outDir, `leads-${w}.png`), fullPage: true });
}

await page.setViewportSize({ width: 1440, height: 900 });
const leadId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaa0001";
await page.goto(`${BASE}/admin/leads/${leadId}/`, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(outDir, "lead-detail-1440.png"), fullPage: true });
await page.goto(`${BASE}/admin/history/`, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(outDir, "history-1440.png"), fullPage: true });

await browser.close();
console.log("PR74_ADMIN_VISUAL_OK", outDir);