import assert from "node:assert/strict";
import test from "node:test";

test("reserve skips visibility RPC for zero-cost free runs when not mock", async () => {
  const prevMock = process.env.PROFESSIONAL_AUDIT_MOCK;
  const prevStore = process.env.PROFESSIONAL_AUDIT_BUDGET_STORE;
  delete process.env.PROFESSIONAL_AUDIT_MOCK;
  process.env.PROFESSIONAL_AUDIT_BUDGET_STORE = "off";
  const { reserveProfessionalBudget } = await import("./professional-budget");
  const r = await reserveProfessionalBudget("00000000-0000-0000-0000-000000000001", 0);
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.reservedUsd, 0);
  if (prevMock === undefined) delete process.env.PROFESSIONAL_AUDIT_MOCK;
  else process.env.PROFESSIONAL_AUDIT_MOCK = prevMock;
  if (prevStore === undefined) delete process.env.PROFESSIONAL_AUDIT_BUDGET_STORE;
  else process.env.PROFESSIONAL_AUDIT_BUDGET_STORE = prevStore;
});

test("paid path fails closed when supabase store required but missing", async () => {
  const prevMock = process.env.PROFESSIONAL_AUDIT_MOCK;
  const prevStore = process.env.PROFESSIONAL_AUDIT_BUDGET_STORE;
  const prevUrl = process.env.SUPABASE_URL;
  delete process.env.PROFESSIONAL_AUDIT_MOCK;
  process.env.PROFESSIONAL_AUDIT_BUDGET_STORE = "supabase";
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const { reserveProfessionalBudget } = await import("./professional-budget");
  const r = await reserveProfessionalBudget("00000000-0000-0000-0000-000000000002", 0.25);
  assert.equal(r.ok, false);
  if (prevMock === undefined) delete process.env.PROFESSIONAL_AUDIT_MOCK;
  else process.env.PROFESSIONAL_AUDIT_MOCK = prevMock;
  if (prevStore === undefined) delete process.env.PROFESSIONAL_AUDIT_BUDGET_STORE;
  else process.env.PROFESSIONAL_AUDIT_BUDGET_STORE = prevStore;
  if (prevUrl === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = prevUrl;
});