import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { HUB_EN_PATH, HUB_HE_PATH } from "../src/lib/pages/locations/paths.ts";

const BASE = process.env.QA_BASE_URL ?? "https://adwrks.co.il";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../migration-audit/nationwide-hub-screenshots");

async function shot(page, path, name, viewport) {
  await page.setViewportSize(viewport);
  await page.goto(`${BASE}${encodeURI(path)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.screenshot({ path: join(OUT, `${name}-${viewport.width >= 800 ? "desktop" : "mobile"}.png`), fullPage: true });
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.addInitScript(() => sessionStorage.setItem("adwrks_popup_session_suppressed", "1"));
  for (const [path, id] of [
    [HUB_HE_PATH, "hub-he"],
    [HUB_EN_PATH, "hub-en"],
  ]) {
    await shot(page, path, id, { width: 1440, height: 900 });
    await shot(page, path, id, { width: 390, height: 844 });
  }
  await browser.close();
  console.log("OK hub screenshots", OUT);
}

main();