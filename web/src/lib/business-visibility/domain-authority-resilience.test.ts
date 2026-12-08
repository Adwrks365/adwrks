import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import { clearDomainAuthorityCacheForTests } from "./domain-authority-cache";
import { fetchDomainAuthority } from "./domain-authority";

const savedEnv: Record<string, string | undefined> = {};
const savedFetch = globalThis.fetch;

function setEnv(key: string, value: string | undefined) {
  if (!(key in savedEnv)) savedEnv[key] = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
}

afterEach(() => {
  globalThis.fetch = savedFetch;
  clearDomainAuthorityCacheForTests();
  for (const [key, value] of Object.entries(savedEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  Object.keys(savedEnv).forEach((k) => delete savedEnv[k]);
});

describe("fetchDomainAuthority resilience", () => {
  beforeEach(() => {
    setEnv("DOMAIN_AUTHORITY_CACHE", "memory");
    setEnv("DATAFORSEO_LOGIN", "test-login");
    setEnv("DATAFORSEO_PASSWORD", "test-pass");
    setEnv("BUSINESS_VISIBILITY_BACKLINKS", undefined);
  });

  test("free check does not call the backlinks API", async () => {
    let called = false;
    globalThis.fetch = async () => {
      called = true;
      throw new Error("network down");
    };
    const report = await fetchDomainAuthority({ domain: "example.co.il", locale: "he" });
    assert.equal(called, false);
    assert.equal(report.available, false);
    assert.match(report.note, /אינם כלולים בבדיקה זו/);
  });

  test("network failure returns unavailable without throwing when backlinks are enabled", async () => {
    setEnv("VISIBILITY_TOOL_ID", "visibility_pro");
    setEnv("BUSINESS_VISIBILITY_BACKLINKS", "on");
    globalThis.fetch = async () => {
      throw new Error("network down");
    };
    const report = await fetchDomainAuthority({ domain: "example.co.il", locale: "he" });
    assert.equal(report.available, false);
    assert.match(report.note, /אינם זמינים כרגע/);
  });

  test("HTTP error returns friendly unavailable note when backlinks are enabled", async () => {
    setEnv("VISIBILITY_TOOL_ID", "visibility_pro");
    setEnv("BUSINESS_VISIBILITY_BACKLINKS", "on");
    globalThis.fetch = async () =>
      new Response("error", { status: 503, statusText: "Service Unavailable" });
    const report = await fetchDomainAuthority({ domain: "example.co.il", locale: "en" });
    assert.equal(report.available, false);
    assert.match(report.note, /aren't available right now/i);
  });
});