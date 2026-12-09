import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3467";
const OUT = path.join(process.cwd(), "..", "migration-audit", "site-check", "pr73-screenshots");
const HUB = "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/";

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
for (const [file, mobile] of [
  ["hub-he-desktop-cta-polish", false],
  ["hub-he-mobile-cta-polish", true],
  ["hub-he-cta-footer", false],
]) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    locale: "he-IL",
  });
  await page.goto(`${BASE}${HUB}`, { waitUntil: "networkidle" });
  if (file.includes("cta-footer")) {
    const closing = page.locator(".tools-hub-closing");
    await closing.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 120));
    await page.locator(".tools-hub-before-footer").waitFor();
    await page.screenshot({ path: path.join(OUT, `${file}.png`) });
  } else {
    await page.screenshot({ path: path.join(OUT, `${file}.png`), fullPage: true });
  }
  await page.close();
  console.log("SHOT", file);
}
await browser.close();
console.log("HUB_CTA_SHOTS_OK");