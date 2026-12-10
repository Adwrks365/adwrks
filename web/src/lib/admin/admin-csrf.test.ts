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

test("CSRF accepts VERCEL_BRANCH_URL origin", () => {
  const prev = process.env.VERCEL_BRANCH_URL;
  process.env.VERCEL_BRANCH_URL = "adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app";
  try {
    assert.equal(
      assertAdminMutationRequest(
        req({
          origin: "https://adwrks-git-feat-phase-b1-admin-foundation-adwrks.vercel.app",
          "x-adwrks-admin-action": "1",
        }),
      ),
      true,
    );
  } finally {
    if (prev === undefined) delete process.env.VERCEL_BRANCH_URL;
    else process.env.VERCEL_BRANCH_URL = prev;
  }
});

test("CSRF accepts AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS", () => {
  const prev = process.env.AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS;
  process.env.AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS = "https://custom-preview.example";
  try {
    assert.equal(
      assertAdminMutationRequest(
        req({
          origin: "https://custom-preview.example",
          "x-adwrks-admin-action": "1",
        }),
      ),
      true,
    );
  } finally {
    if (prev === undefined) delete process.env.AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS;
    else process.env.AGENCY_ADMIN_CSRF_ALLOWED_ORIGINS = prev;
  }
});

test("CSRF rejects random vercel.app origin", () => {
  assert.equal(
    assertAdminMutationRequest(
      req({
        origin: "https://evil-random.vercel.app",
        "x-adwrks-admin-action": "1",
      }),
    ),
    false,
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