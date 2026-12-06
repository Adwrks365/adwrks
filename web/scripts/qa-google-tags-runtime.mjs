/**
 * Runtime proof against the real gtag.js library.
 * The production bug pushes rest arrays. gtag.js ignores those commands, so the
 * Google Ads tag never registers. The arguments queue does register it once.
 *
 * Does not submit leads, call paid visibility APIs, or change Google accounts.
 */
import { chromium } from "playwright";

const GA4 = "G-T4TE22LLC1";
const ADS = "AW-11221673873";

async function boot(page, install) {
  await page.setContent("<!doctype html><title>gtag</title><body></body>", { waitUntil: "domcontentloaded" });
  await page.evaluate(install, { GA4, ADS });
  await page.waitForTimeout(4000);
  return page.evaluate(() => ({
    keys: Object.keys(window.google_tag_manager || {}),
    adsScripts: [...document.scripts].filter((script) => script.src.includes("AW-")).length,
    layer: (window.dataLayer || []).map((item) => ({
      kind: Object.prototype.toString.call(item),
      command: item && item[0],
      name: item && (item[1] || item.event),
    })),
  }));
}

const broken = ({ GA4, ADS }) => {
  window.dataLayer = [];
  window.gtag = (...args) => {
    window.dataLayer.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA4, { send_page_view: false });
  window.gtag("config", ADS);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4}`;
  document.head.appendChild(script);
};

const fixed = ({ GA4, ADS }) => {
  window.dataLayer = [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA4, { send_page_view: false });
  window.gtag("config", ADS);
  window.gtag("event", "page_view", { page_locale: "he", page_path: "/", send_to: GA4 });
  window.gtag("event", "lead_submit", { page_locale: "he", form_id: "homepage-contact", send_to: GA4 });
  window.gtag("event", "site_check_complete", { page_locale: "he", send_to: GA4 });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4}`;
  document.head.appendChild(script);
};

const browser = await chromium.launch({ headless: true });
const brokenState = await boot(await browser.newPage(), broken);
const fixedState = await boot(await browser.newPage(), fixed);
await browser.close();

console.log(JSON.stringify({ brokenState, fixedState }, null, 2));

if (brokenState.keys.includes(ADS)) {
  console.error("BROKEN_STUB_REGISTERED_ADS");
  process.exitCode = 1;
}
if (!fixedState.keys.includes(ADS) || !fixedState.keys.includes("ads_pageview")) {
  console.error("FIXED_STUB_MISSING_ADS");
  process.exitCode = 1;
}
if (fixedState.adsScripts !== 1) {
  console.error("ADS_SCRIPT_COUNT", fixedState.adsScripts);
  process.exitCode = 1;
}
const arrays = fixedState.layer.filter((item) => item.kind === "[object Array]" && item.command);
if (arrays.length) {
  console.error("FIXED_QUEUE_CONTAINS_ARRAYS", arrays);
  process.exitCode = 1;
}
if (!process.exitCode) console.log("RUNTIME_OK");
