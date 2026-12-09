import test from "node:test";
import assert from "node:assert/strict";
import {
  applyAdminAuthCookiePolicy,
  resolveAdminAuthCookiePersistence,
} from "./auth-cookie-policy";
import { ADMIN_REMEMBER_ME_MAX_AGE_SEC } from "./session-cookies";

test("session mode strips Supabase default maxAge", () => {
  const opts = applyAdminAuthCookiePolicy(
    { maxAge: 400 * 24 * 60 * 60, path: "/", sameSite: "lax" },
    "session",
  );
  assert.equal(opts.maxAge, undefined);
  assert.equal(opts.expires, undefined);
});

test("remember mode applies 30d maxAge", () => {
  const opts = applyAdminAuthCookiePolicy({ maxAge: 999 }, "remember");
  assert.equal(opts.maxAge, ADMIN_REMEMBER_ME_MAX_AGE_SEC);
  assert.equal(opts.expires, undefined);
});

test("login remember resolves before marker", () => {
  assert.equal(resolveAdminAuthCookiePersistence(undefined, true), "login-remember");
  assert.equal(resolveAdminAuthCookiePersistence(undefined, false), "session");
  assert.equal(resolveAdminAuthCookiePersistence("1"), "remember");
});