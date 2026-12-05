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

  it("is on by default when DataForSEO credentials exist", () => {
    env("DATAFORSEO_LOGIN", "user");
    env("DATAFORSEO_PASSWORD", "pass");
    env("BUSINESS_VISIBILITY_BACKLINKS", undefined);
    assert.equal(backlinksSummaryEnabled(), true);
  });

  it("respects BUSINESS_VISIBILITY_BACKLINKS=off", () => {
    env("DATAFORSEO_LOGIN", "user");
    env("DATAFORSEO_PASSWORD", "pass");
    env("BUSINESS_VISIBILITY_BACKLINKS", "off");
    assert.equal(backlinksSummaryEnabled(), false);
  });
});