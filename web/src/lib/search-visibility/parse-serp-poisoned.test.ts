import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countPoisonedCorrections, serpItemRestoredFromWeb, topOrganicForTrace, type SerpItem } from "./parse-serp-items";

describe("poisoned organic markers", () => {
  it("counts from_web checks and traces them", () => {
    const items: SerpItem[] = [
      { type: "organic", rank_group: 1, url: "https://example.co.il/", checks: ["from_web"] },
      { type: "organic", rank_group: 2, url: "https://other.co.il/" },
    ];
    assert.equal(serpItemRestoredFromWeb(items[0]!), true);
    assert.equal(countPoisonedCorrections(items), 1);
    const trace = topOrganicForTrace(items);
    assert.equal(trace[0]!.fromWeb, true);
    assert.equal(trace[1]!.fromWeb, undefined);
  });
});