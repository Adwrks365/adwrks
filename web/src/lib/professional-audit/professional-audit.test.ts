import assert from "node:assert/strict";
import test from "node:test";
import { buildProfessionalAuditEstimate } from "./cost-estimate";
import { listModuleDefinitions, moduleAvailability } from "./module-registry";
import { normalizeProfessionalAuditUrl } from "./url-guard";
import { validateProfessionalAuditInput } from "./orchestrator";

test("module registry lists six B2 modules", () => {
  assert.equal(listModuleDefinitions().length, 6);
});

test("normalizeProfessionalAuditUrl adds https scheme", () => {
  const r = normalizeProfessionalAuditUrl("example.co.il");
  assert.equal(r.ok, true);
  if (r.ok) assert.match(r.normalizedUrl, /^https:\/\//);
});

test("normalize rejects credentials in URL", () => {
  const r = normalizeProfessionalAuditUrl("https://user:pass@example.com");
  assert.equal(r.ok, false);
});

test("estimate sums module costs", () => {
  const est = buildProfessionalAuditEstimate(["technical_seo", "google_visibility"]);
  assert.ok(est.totalUsdTypical >= 0);
  assert.equal(est.requiresExplicitApproval, true);
});

test("paid modules blocked without PROFESSIONAL_AUDIT_ALLOW_PAID", () => {
  const prev = process.env.PROFESSIONAL_AUDIT_ALLOW_PAID;
  delete process.env.PROFESSIONAL_AUDIT_ALLOW_PAID;
  assert.equal(moduleAvailability("google_visibility"), "blocked_provider");
  if (prev) process.env.PROFESSIONAL_AUDIT_ALLOW_PAID = prev;
});

test("free modules available when live free enabled", () => {
  const prevMock = process.env.PROFESSIONAL_AUDIT_MOCK;
  const prevLive = process.env.PROFESSIONAL_AUDIT_LIVE_FREE_MODULES;
  delete process.env.PROFESSIONAL_AUDIT_MOCK;
  process.env.PROFESSIONAL_AUDIT_LIVE_FREE_MODULES = "1";
  assert.equal(moduleAvailability("technical_seo"), "available");
  if (prevMock === undefined) delete process.env.PROFESSIONAL_AUDIT_MOCK;
  else process.env.PROFESSIONAL_AUDIT_MOCK = prevMock;
  if (prevLive === undefined) delete process.env.PROFESSIONAL_AUDIT_LIVE_FREE_MODULES;
  else process.env.PROFESSIONAL_AUDIT_LIVE_FREE_MODULES = prevLive;
});

test("validate requires modules", async () => {
  const r = await validateProfessionalAuditInput({
    websiteUrl: "https://example.co.il",
    moduleIds: [],
    market: { countryCode: "IL", language: "he" },
  });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.code, "no_modules");
});