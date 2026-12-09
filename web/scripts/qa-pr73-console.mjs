/** Console error scan for PR #73 tool pages (Playwright). */
import { chromium } from "playwright";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3462";
const PAGES = [
  "/",
  "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/",
  "/en/tools/",
  "/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
];

const browser = await chromium.launch();
for (const mobile of [false, true]) {
  const ctx = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
  });
  for (const path of PAGES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
    if (errors.length) {
      console.error("CONSOLE", mobile ? "mobile" : "desktop", path, errors);
      process.exitCode = 1;
    } else {
      console.log("CONSOLE_OK", mobile ? "mobile" : "desktop", path);
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();