import test from "node:test";
import assert from "node:assert/strict";
import { adminPasswordRecoverySafeNextPath } from "./password-recovery";

test("recovery callback ignores external next paths", () => {
  assert.equal(adminPasswordRecoverySafeNextPath("/admin/reset-password/"), "/admin/reset-password/");
  assert.equal(adminPasswordRecoverySafeNextPath("https://evil.example/"), "/admin/reset-password/");
  assert.equal(adminPasswordRecoverySafeNextPath("/admin/"), "/admin/reset-password/");
});