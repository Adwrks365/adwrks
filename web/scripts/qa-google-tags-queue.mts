/**
 * Mock check of the production queue. No network, no form submit, no Google account changes.
 */
import { ensureGoogleTagQueue, pushGa4Event, pushLeadSubmitEvent } from "../src/lib/google-tag-queue";
import { GA4_MEASUREMENT_ID, GOOGLE_ADS_ID } from "../src/lib/analytics";

type Command = IArguments;

function installWindow() {
  const dataLayer: unknown[] = [];
  const win = {
    dataLayer,
    gtag: undefined as ((...args: unknown[]) => void) | undefined,
    __adwrksGoogleConfig: undefined as 1 | undefined,
  };
  Object.assign(globalThis, { window: win });
  return win;
}

function commands(dataLayer: unknown[]) {
  return dataLayer.filter(
    (item): item is Command => Object.prototype.toString.call(item) === "[object Arguments]",
  );
}

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const win = installWindow();
pushLeadSubmitEvent("he", "homepage-contact");
ensureGoogleTagQueue();
pushGa4Event("page_view", { page_path: "/", page_location: "https://adwrks.co.il/", page_locale: "he" });
pushGa4Event("page_view", { page_path: "/en/", page_location: "https://adwrks.co.il/en/", page_locale: "en" });
pushGa4Event("site_check_complete", { page_locale: "he" });

const queued = commands(win.dataLayer);
const names = queued.map((item) => (item[0] === "event" ? `event:${item[1]}` : `${item[0]}:${item[1] ?? ""}`));

assert(names[0]?.startsWith("js:"), `js first, got ${names.join(" | ")}`);
assert(names.filter((name) => name === `config:${GA4_MEASUREMENT_ID}`).length === 1, "GA4 config once");
assert(names.filter((name) => name === `config:${GOOGLE_ADS_ID}`).length === 1, "Ads config once");
assert(queued.filter((item) => item[1] === "page_view").length === 2, "one page_view per navigation");
assert(queued.filter((item) => item[1] === "lead_submit").length === 1, "one lead_submit");
assert(queued.filter((item) => item[1] === "site_check_complete").length === 1, "one site_check_complete");

const gaConfig = queued.find((item) => item[0] === "config" && item[1] === GA4_MEASUREMENT_ID);
assert(gaConfig?.[2]?.send_page_view === false, "automatic page_view disabled");

const lead = queued.find((item) => item[1] === "lead_submit");
assert(lead?.[2]?.form_id === "homepage-contact", "form_id preserved");
assert(lead?.[2]?.page_locale === "he", "lead locale preserved");
assert(lead?.[2]?.send_to === GA4_MEASUREMENT_ID, "lead stays on GA4");

const scan = queued.find((item) => item[1] === "site_check_complete");
assert(scan?.[2]?.page_locale === "he", "scan locale preserved");
assert(!win.dataLayer.some((item) => Object.prototype.toString.call(item) === "[object Array]"), "no rest arrays");
assert(
  !win.dataLayer.some((item) => item && typeof item === "object" && "event" in (item as object)),
  "no duplicate object events",
);

console.log("QUEUE_OK", names.join(" | "));
