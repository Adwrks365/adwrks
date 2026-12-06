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
  process.env.DATAFORSEO_LOGIN = "x";
  process.env.DATAFORSEO_PASSWORD = "y";
});

const profile = {
  businessName: "S.O.V Beauty Spa",
  domain: "sov-spa.co.il",
  targetMarket: { countryCode: "IL" as const, countryLabel: "ישראל", searchLanguage: "he" as const },
  offerings: [],
  serviceAreas: [],
};

test("one failed and one successful query is partial", async () => {
  let call = 0;
  globalThis.fetch = async () => {
    call += 1;
    if (call === 1) {
      return new Response(
        JSON.stringify({
          status_code: 20000,
          tasks: [{ id: "t1", status_code: 40101, status_message: "No Search Results.", result: [] }],
        }),
        { status: 200 },
      );
    }
    return new Response(
      JSON.stringify({
        status_code: 20000,
        tasks: [
          {
            id: "t2",
            status_code: 20000,
            result: [{ items: [{ type: "organic", url: "https://www.facebook.com/spa", title: "Spa" }] }],
          },
        ],
      }),
      { status: 200 },
    );
  };
  const result = await searchPublicProfiles({ locale: "he", profile: profile as never, checkId: "partial-test" });
  assert.equal(result.partial, true);
  assert.equal(result.queriesSucceeded, 1);
  assert.equal(result.searchRan, true);
  assert.equal(result.failedQueries.length, 1);
  assert.equal(result.failedQueries[0]?.taskStatusCode, 40101);
});