import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { backlinksSummaryEnabled } from "./domain-authority";

const saved: Record<string, string | undefined> = {};

function env(key: string, value: string | undefined) {
  if (!(key in saved)) saved[key] = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

afterEach(() => {
  for (const [k, v] of Object.entries(saved)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

describe("backlinksSummaryEnabled", () => {
  it("is off without credentials", () => {
    env("DATAFORSEO_LOGIN", undefined);
    env("DATAFORSEO_PASSWORD", undefined);
    env("BUSINESS_VISIBILITY_BACKLINKS", undefined);
    assert.equal(backlinksSummaryEnabled(), false);
  });

  it("stays off by default even when DataForSEO credentials exist (free check)", () => {
    env("DATAFORSEO_LOGIN", "user");
    env("DATAFORSEO_PASSWORD", "pass");
    env("BUSINESS_VISIBILITY_BACKLINKS", undefined);
    assert.equal(backlinksSummaryEnabled(), false);
  });

  it("stays off on public free tool even when BUSINESS_VISIBILITY_BACKLINKS=on", () => {
    env("DATAFORSEO_LOGIN", "user");
    env("DATAFORSEO_PASSWORD", "pass");
    env("BUSINESS_VISIBILITY_BACKLINKS", "on");
    env("VISIBILITY_TOOL_ID", undefined);
    assert.equal(backlinksSummaryEnabled(), false);
  });

  it("enables only for visibility_pro with BUSINESS_VISIBILITY_BACKLINKS=on", () => {
    env("DATAFORSEO_LOGIN", "user");
    env("DATAFORSEO_PASSWORD", "pass");
    env("BUSINESS_VISIBILITY_BACKLINKS", "on");
    env("VISIBILITY_TOOL_ID", "visibility_pro");
    assert.equal(backlinksSummaryEnabled(), true);
  });
});