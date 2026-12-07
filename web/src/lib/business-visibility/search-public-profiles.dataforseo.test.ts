import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { searchPublicProfiles } from "./search-public-profiles";

const savedFetch = globalThis.fetch;
const savedLogin = process.env.DATAFORSEO_LOGIN;
const savedPassword = process.env.DATAFORSEO_PASSWORD;

afterEach(() => {
  globalThis.fetch = savedFetch;
  if (savedLogin === undefined) delete process.env.DATAFORSEO_LOGIN;
  else process.env.DATAFORSEO_LOGIN = savedLogin;
  if (savedPassword === undefined) delete process.env.DATAFORSEO_PASSWORD;
  else process.env.DATAFORSEO_PASSWORD = savedPassword;
});

beforeEach(() => {
  process.env.DATAFORSEO_LOGIN = "probe-login";
  process.env.DATAFORSEO_PASSWORD = "probe-pass";
  delete process.env.SEARCH_VISIBILITY_PROVIDER;
});

const profile = {
  businessName: "S.O.V Beauty Spa",
  domain: "sov-spa.co.il",
  targetMarket: { countryCode: "IL" as const, countryLabel: "ישראל", searchLanguage: "he" as const },
  offerings: [],
  serviceAreas: [],
};

test("HTTP 200 with API 40100 is provider failure, not silent no_results", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return new Response(
      JSON.stringify({
        status_code: 40100,
        status_message: "You are not authorized to access this resource.",
        tasks: [],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  };
  const result = await searchPublicProfiles({
    locale: "he",
    profile: profile as never,
    checkId: "test-check",
  });
  assert.equal(calls, 2);
  assert.equal(result.searchRan, false);
  assert.equal(result.enabled, true);
  assert.match(result.note, /קישורים מהאתר/);
});

test("successful task with empty items counts as searchRan", async () => {
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        status_code: 20000,
        tasks: [
          {
            id: "task-ok",
            status_code: 20000,
            result: [{ items: [] }],
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  const result = await searchPublicProfiles({
    locale: "he",
    profile: profile as never,
    checkId: "test-check-ok",
  });
  assert.equal(result.searchRan, true);
  assert.equal(result.findings.length, 0);
});