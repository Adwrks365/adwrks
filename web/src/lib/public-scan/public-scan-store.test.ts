import assert from "node:assert/strict";
import test from "node:test";
import { isPublicScanDeploy, publicScanStoreBackend } from "./public-scan-store";

function withEnv(patch: Record<string, string | undefined>, fn: () => void) {
  const prev: Record<string, string | undefined> = {};
  for (const key of Object.keys(patch)) {
    prev[key] = process.env[key];
    const val = patch[key];
    if (val === undefined) delete process.env[key];
    else process.env[key] = val;
  }
  try {
    fn();
  } finally {
    for (const key of Object.keys(patch)) {
      const val = prev[key];
      if (val === undefined) delete process.env[key];
      else process.env[key] = val;
    }
  }
}

test("local npm start defaults to memory even with VERCEL_ENV=production", () => {
  withEnv(
    { VERCEL: undefined, VERCEL_ENV: "production", PUBLIC_SCAN_STORE: undefined, SUPABASE_URL: "https://x.supabase.co", SUPABASE_SECRET_KEY: "secret" },
    () => {
      assert.equal(isPublicScanDeploy(), false);
      assert.equal(publicScanStoreBackend(), "memory");
    },
  );
});

test("Vercel preview requires supabase when creds present", () => {
  withEnv(
    {
      VERCEL: "1",
      VERCEL_ENV: "preview",
      PUBLIC_SCAN_STORE: undefined,
      SUPABASE_URL: "https://x.supabase.co",
      SUPABASE_SECRET_KEY: "secret",
    },
    () => {
      assert.equal(isPublicScanDeploy(), true);
      assert.equal(publicScanStoreBackend(), "supabase");
    },
  );
});

test("Vercel preview fails closed without supabase", () => {
  withEnv(
    { VERCEL: "1", VERCEL_ENV: "preview", PUBLIC_SCAN_STORE: undefined, SUPABASE_URL: undefined, SUPABASE_SECRET_KEY: undefined },
    () => {
      assert.equal(publicScanStoreBackend(), "off");
    },
  );
});