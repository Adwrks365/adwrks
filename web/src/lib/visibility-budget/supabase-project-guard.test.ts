import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertVisibilityBudgetSupabaseProject,
  BLOCKED_VISIBILITY_BUDGET_SUPABASE_REFS,
  supabaseProjectRefFromUrl,
} from "./supabase-project-guard";

describe("supabase project guard", () => {
  it("extracts project ref from supabase url", () => {
    assert.equal(
      supabaseProjectRefFromUrl("https://my-adwrks-prod.supabase.co"),
      "my-adwrks-prod",
    );
  });

  it("blocks Insytix project ref", () => {
    assert.ok(BLOCKED_VISIBILITY_BUDGET_SUPABASE_REFS.has("wogiywmqsluwqpacmeca"));
    const result = assertVisibilityBudgetSupabaseProject(
      "https://wogiywmqsluwqpacmeca.supabase.co",
    );
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, "blocked_project");
  });

  it("requires explicit ref match when env set", () => {
    const prev = process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF;
    process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF = "adwrks-visibility";
    try {
      const fail = assertVisibilityBudgetSupabaseProject("https://other.supabase.co");
      assert.equal(fail.ok, false);
      if (!fail.ok) assert.equal(fail.reason, "ref_mismatch");
      const ok = assertVisibilityBudgetSupabaseProject("https://adwrks-visibility.supabase.co");
      assert.equal(ok.ok, true);
    } finally {
      if (prev === undefined) delete process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF;
      else process.env.VISIBILITY_BUDGET_SUPABASE_PROJECT_REF = prev;
    }
  });
});