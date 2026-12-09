import assert from "node:assert/strict";
import test from "node:test";
import {
  isAllowedFixtureTargetUrl,
  isVercelProductionDeploy,
  normalizePageSpeedTargetUrl,
} from "./validate-url";

const FIXTURE = "http://127.0.0.1:3461/site-check-sample/wave2/ga4-only/";

test("Vercel production blocks loopback fixture URL even under /site-check-sample/", () => {
  const prevEnv = process.env.VERCEL;
  const prevVercelEnv = process.env.VERCEL_ENV;
  process.env.VERCEL = "1";
  process.env.VERCEL_ENV = "production";
  try {
    assert.equal(normalizePageSpeedTargetUrl(FIXTURE), null);
    const parsed = new URL(FIXTURE);
    assert.equal(isAllowedFixtureTargetUrl(parsed), false);
    assert.equal(isVercelProductionDeploy(), true);
  } finally {
    if (prevEnv === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevEnv;
    if (prevVercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevVercelEnv;
  }
});

test("local server allows loopback fixture URL when VERCEL unset", () => {
  const prevVercel = process.env.VERCEL;
  const prevEnv = process.env.VERCEL_ENV;
  delete process.env.VERCEL;
  delete process.env.VERCEL_ENV;
  try {
    const normalized = normalizePageSpeedTargetUrl(FIXTURE);
    assert.ok(normalized);
    assert.match(normalized!, /site-check-sample\/wave2\/ga4-only/);
  } finally {
    if (prevVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = prevVercel;
    if (prevEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = prevEnv;
  }
});

test("blocks cloud metadata and private IPv4", () => {
  assert.equal(normalizePageSpeedTargetUrl("http://169.254.169.254/"), null);
  assert.equal(normalizePageSpeedTargetUrl("http://10.0.0.1/"), null);
  assert.equal(normalizePageSpeedTargetUrl("http://192.168.1.1/"), null);
});

test("allows public https URL", () => {
  const u = normalizePageSpeedTargetUrl("https://example.com/path/");
  assert.equal(u, "https://example.com/path/");
});