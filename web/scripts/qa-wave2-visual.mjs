/**
 * Wave 2 visual QA — local server required.
 * Usage: QA_BASE_URL=http://127.0.0.1:3470 node scripts/qa-wave2-visual.mjs
 */
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3470";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "../../migration-audit/site-check/wave2-screenshots");

const WIDTHS = [1440, 1280, 1024, 768, 390];
const PAGES = [
  { id: "tags-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%AA%D7%92%D7%99-%D7%9E%D7%93%D7%99%D7%93%D7%94/", scan: true },
  { id: "tags-en", path: "/en/tools/tracking-tag-checker/", scan: true },
  { id: "leads-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%9C%D7%A7%D7%91%D7%9C%D7%AA-%D7%A4%D7%A0%D7%99%D7%95%D7%AA/", scan: true },
  { id: "leads-en", path: "/en/tools/lead-readiness-checker/", scan: true },
  { id: "hub-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/" },
  { id: "home-he", path: "/" },
  { id: "service-he", path: "/google-ads/" },
];

function fail(msg) {
  console.error("WAVE2_VISUAL_FAIL", msg);
  process.exit(1);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  for (const pageSpec of PAGES) {
    for (const width of WIDTHS) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      await page.goto(`${BASE}${pageSpec.path}`, { waitUntil: "networkidle" });
      const cookie = page.getByRole("button", { name: /מאשר|Accept/i });
      if (await cookie.count()) await cookie.first().click({ timeout: 2000 }).catch(() => {});
      const h1 = await page.locator("h1").count();
      if (h1 !== 1) fail(`${pageSpec.id} w${width} h1=${h1}`);
      await page.screenshot({
        path: path.join(OUT, `${pageSpec.id}-w${width}-before.png`),
        fullPage: width <= 768,
      });
      if (pageSpec.scan) {
        await page.locator(".pro-scan-input__field").fill(`${BASE}/site-check-sample/wave2/ga4-only/`);
        await page.locator(".pro-scan-input__submit").click();
        await page.locator(".pro-scan-report-band").waitFor({ timeout: 25000 });
        await page.screenshot({
          path: path.join(OUT, `${pageSpec.id}-w${width}-after.png`),
          fullPage: width <= 768,
        });
      }
      if (width === 1280 && (pageSpec.id === "home-he" || pageSpec.id === "hub-he" || pageSpec.id === "service-he")) {
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.locator("footer").waitFor({ state: "visible", timeout: 15000 });
        await page.locator("footer").screenshot({
          path: path.join(OUT, `${pageSpec.id}-footer-closed-w${width}.png`),
        });
        const toggle = page.locator(".site-footer-tools-toggle");
        if (await toggle.count()) {
          await toggle.click();
          await page.locator(".site-footer-tools-list.is-open").waitFor({ timeout: 5000 });
          await page.locator("footer").screenshot({
            path: path.join(OUT, `${pageSpec.id}-footer-open-w${width}.png`),
          });
        }
      }
      await page.close();
    }
  }
  await browser.close();
  console.log("WAVE2_VISUAL_OK", { out: OUT, shots: PAGES.length * WIDTHS.length });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});