import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

describe("visibilityDemoAllowed", () => {
  const env = process.env;

  afterEach(() => {
    process.env = { ...env };
  });

  it("blocks demo on Vercel production", async () => {
    process.env.VERCEL_ENV = "production";
    const { visibilityDemoAllowed } = await import("./visibility-demo-env");
    assert.equal(visibilityDemoAllowed(), false);
  });

  it("allows demo on preview and local", async () => {
    for (const v of ["preview", "development", undefined] as const) {
      if (v === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = v;
      const { visibilityDemoAllowed } = await import("./visibility-demo-env");
      assert.equal(visibilityDemoAllowed(), true);
    }
  });
});