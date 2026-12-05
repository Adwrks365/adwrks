import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  dataforSeoOrganicTaskBase,
  dataforSeoResolvePoisonedResults,
} from "./dataforseo-request-options";

describe("dataforSeoResolvePoisonedResults", () => {
  it("is false by default", () => {
    delete process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS;
    assert.equal(dataforSeoResolvePoisonedResults(), false);
  });

  it("respects env flag", () => {
    process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS = "true";
    assert.equal(dataforSeoResolvePoisonedResults(), true);
    delete process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS;
  });
});

describe("dataforSeoOrganicTaskBase", () => {
  it("includes poisoned flag only when enabled", () => {
    delete process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS;
    const off = dataforSeoOrganicTaskBase({
      keyword: "test",
      location_code: 2376,
      language_code: "he",
      device: "mobile",
      depth: 20,
    });
    assert.equal(off.resolve_poisoned_results, undefined);
    assert.equal(off.resolve_goto_urls, true);

    process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS = "1";
    const on = dataforSeoOrganicTaskBase({
      keyword: "test",
      location_code: 2376,
      language_code: "he",
      device: "mobile",
      depth: 20,
      load_async_ai_overview: true,
    });
    assert.equal(on.resolve_poisoned_results, true);
    assert.equal(on.load_async_ai_overview, true);
    delete process.env.DATAFORSEO_RESOLVE_POISONED_RESULTS;
  });

  it("includes se_domain when DATAFORSEO_SE_DOMAIN is set", () => {
    const prev = process.env.DATAFORSEO_SE_DOMAIN;
    process.env.DATAFORSEO_SE_DOMAIN = "google.co.il";
    try {
      const task = dataforSeoOrganicTaskBase({
        keyword: "test",
        location_code: 2376,
        language_code: "he",
        device: "mobile",
        depth: 20,
      });
      assert.equal(task.se_domain, "google.co.il");
    } finally {
      if (prev === undefined) delete process.env.DATAFORSEO_SE_DOMAIN;
      else process.env.DATAFORSEO_SE_DOMAIN = prev;
    }
  });
});