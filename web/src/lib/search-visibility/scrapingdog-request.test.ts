import assert from "node:assert/strict";
import test from "node:test";
import { scrapingdogSearchParams, scrapingdogSearchTarget } from "./scrapingdog-request";

test("desktop and mobile each send one search flag", () => {
  const desktop = scrapingdogSearchTarget({
    countryCode: "IL",
    locationCode: 1007978,
    language: "he",
    device: "desktop",
  });
  assert.equal(desktop.location, "Jerusalem,Israel");
  assert.equal(desktop.language, "iw");
  const desktopParams = scrapingdogSearchParams({
    query: "הובלות בירושלים",
    apiKey: "test-key",
    target: desktop,
  });
  assert.equal(desktopParams.get("advance_search"), "true");
  assert.equal(desktopParams.get("page"), "0");
  assert.equal(desktopParams.has("mob_search"), false);

  const mobile = scrapingdogSearchTarget({
    countryCode: "IL",
    locationCode: 2376,
    language: "en",
    device: "mobile",
  });
  assert.equal(mobile.location, "Israel");
  const mobileParams = scrapingdogSearchParams({
    query: "movers",
    apiKey: "test-key",
    target: mobile,
  });
  assert.equal(mobileParams.get("mob_search"), "true");
  assert.equal(mobileParams.has("advance_search"), false);
});
