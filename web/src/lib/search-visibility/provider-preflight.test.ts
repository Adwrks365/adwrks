import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { preflightPaidSearchProvider } from "./provider-preflight";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  mock.restoreAll();
});

describe("preflightPaidSearchProvider", () => {
  it("skips when provider mode is off", async () => {
    process.env.SEARCH_VISIBILITY_PROVIDER = "off";
    const r = await preflightPaidSearchProvider();
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.provider, "none");
  });

  it("fails on zero balance", async () => {
    process.env.SEARCH_VISIBILITY_PROVIDER = "live";
    process.env.DATAFORSEO_LOGIN = "user";
    process.env.DATAFORSEO_PASSWORD = "pass";
    mock.method(globalThis, "fetch", async () => ({
      status: 200,
      json: async () => ({
        status_code: 20000,
        tasks: [{ result: [{ money: { balance: 0 } }] }],
      }),
    }));
    const r = await preflightPaidSearchProvider();
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.reason, "provider_insufficient_balance");
  });

  it("scrapingdog preflight never calls DataForSEO", async () => {
    process.env.SEARCH_VISIBILITY_PROVIDER = "scrapingdog";
    process.env.SCRAPINGDOG_API_KEY = "dog-key";
    process.env.VISIBILITY_BUDGET_STORE = "memory";
    process.env.VISIBILITY_CREDIT_RESERVE = "100";
    process.env.DATAFORSEO_LOGIN = "user";
    process.env.DATAFORSEO_PASSWORD = "pass";
    const hosts: string[] = [];
    mock.method(globalThis, "fetch", async (input: string | URL | Request) => {
      const url = input instanceof Request ? input.url : String(input);
      hosts.push(new URL(url).host);
      return new Response(JSON.stringify({ credits: 3000 }), { status: 200 });
    });
    const r = await preflightPaidSearchProvider();
    assert.equal(r.ok, true);
    if (r.ok) assert.equal(r.provider, "scrapingdog");
    assert.equal(hosts.some((host) => host.includes("dataforseo")), false);
    assert.ok(hosts.some((host) => host.includes("scrapingdog")));
  });

  it("fails on timeout", async () => {
    process.env.SEARCH_VISIBILITY_PROVIDER = "live";
    process.env.DATAFORSEO_LOGIN = "user";
    process.env.DATAFORSEO_PASSWORD = "pass";
    mock.method(globalThis, "fetch", async () => {
      throw new Error("TimeoutError");
    });
    const r = await preflightPaidSearchProvider();
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.reason, "provider_unreachable");
  });
});