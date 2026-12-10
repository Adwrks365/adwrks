import test from "node:test";
import assert from "node:assert/strict";
import { loginRateLimitBucketKey } from "./login-rate-limit-bucket";

test("loginRateLimitBucketKey is stable for same day/ip/email", () => {
  const a = loginRateLimitBucketKey("1.2.3.4", "User@Example.com");
  const b = loginRateLimitBucketKey("1.2.3.4", "user@example.com");
  assert.equal(a, b);
  assert.equal(a.length, 48);
});