import test from "node:test";
import assert from "node:assert/strict";
import { assertAdminMutationRequest } from "./admin-csrf";

function req(headers: Record<string, string>): Request {
  return new Request("https://adwrks.co.il/api/admin/leads/", {
    method: "PATCH",
    headers,
  });
}

test("CSRF rejects missing action header", () => {
  assert.equal(assertAdminMutationRequest(req({ origin: "https://adwrks.co.il" })), false);
});

test("CSRF accepts valid origin and header", () => {
  assert.equal(
    assertAdminMutationRequest(
      req({
        origin: "https://adwrks.co.il",
        "x-adwrks-admin-action": "1",
      }),
    ),
    true,
  );
});

test("CSRF accepts Vercel preview origin", () => {
  assert.equal(
    assertAdminMutationRequest(
      req({
        origin: "https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app",
        "x-adwrks-admin-action": "1",
      }),
    ),
    true,
  );
});

test("CSRF rejects foreign origin", () => {
  assert.equal(
    assertAdminMutationRequest(
      req({
        origin: "https://evil.example",
        "x-adwrks-admin-action": "1",
      }),
    ),
    false,
  );
});