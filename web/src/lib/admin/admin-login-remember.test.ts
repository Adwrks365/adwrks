import assert from "node:assert/strict";
import {
  ADMIN_LOGIN_REMEMBER_EMAIL_KEY,
  ADMIN_LOGIN_REMEMBER_FLAG_KEY,
  persistAdminLoginRememberPrefs,
  readAdminLoginRememberPrefs,
} from "./admin-login-remember";

function mockStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

const storage = mockStorage();
persistAdminLoginRememberPrefs(
  { email: "Owner@Example.co.il", rememberMe: true },
  storage,
);
assert.deepEqual(readAdminLoginRememberPrefs(storage), {
  email: "owner@example.co.il",
  rememberMe: true,
});
assert.equal(storage.getItem(ADMIN_LOGIN_REMEMBER_FLAG_KEY), "1");

persistAdminLoginRememberPrefs({ email: "owner@example.co.il", rememberMe: false }, storage);
assert.equal(storage.getItem(ADMIN_LOGIN_REMEMBER_EMAIL_KEY), null);
assert.equal(storage.getItem(ADMIN_LOGIN_REMEMBER_FLAG_KEY), null);
assert.equal(readAdminLoginRememberPrefs(storage), null);

console.log("admin-login-remember.test OK");