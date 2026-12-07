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