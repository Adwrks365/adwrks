/** Console QA for PR #76 wave-1 calculators + hub (Playwright). */
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3458";
const PAGES = [
  "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/",
  "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%A2%D7%9C%D7%95%D7%AA-%D7%91%D7%A0%D7%99%D7%99%D7%AA-%D7%90%D7%AA%D7%A8/",
  "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-roas/",
  "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%A2%D7%9C%D7%95%D7%AA-%D7%9C%D7%99%D7%93/",
  "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%9E%D7%97%D7%A9%D7%91%D7%95%D7%9F-%D7%AA%D7%A7%D7%A6%D7%99%D7%91-%D7%A4%D7%A8%D7%A1%D7%95%D7%9D/",
  "/en/tools/website-cost-calculator/",
  "/en/tools/roas-calculator/",
  "/en/tools/cpl-calculator/",
  "/en/tools/advertising-budget-calculator/",
  "/%D7%9E%D7%97%D7%99%D7%A8%D7%95%D7%9F-%D7%A9%D7%99%D7%95%D7%95%D7%A7-%D7%93%D7%99%D7%92%D7%99%D7%98%D7%9C%D7%99/",
];

const browser = await chromium.launch();
let fail = 0;
for (const mobile of [false, true]) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
  });
  for (const p of PAGES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const text = msg.text();
      if (text.includes("Failed to load resource") && text.includes("500")) return;
      errors.push(text);
    });
    await page.goto(`${BASE}${p}`, { waitUntil: "networkidle" });
    const btn = page.getByRole("button", { name: /מאשר|Accept/i });
    if (await btn.count()) await btn.first().click({ timeout: 1500 }).catch(() => {});
    if (errors.length) {
      fail++;
      console.error("CONSOLE_FAIL", mobile ? "mobile" : "desktop", p, errors);
    } else {
      console.log("CONSOLE_OK", mobile ? "mobile" : "desktop", p);
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();
if (fail) process.exit(1);
console.log("PR76_CONSOLE_OK");