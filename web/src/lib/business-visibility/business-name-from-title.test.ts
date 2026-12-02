import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { businessNameFromPageTitle, serviceAreaFromCorpus } from "./business-name-from-title";

describe("businessNameFromPageTitle", () => {
  it("picks brand after service–location headline", () => {
    const r = businessNameFromPageTitle("הובלות בירושלים – אקספרס הובלות");
    assert.ok(r);
    assert.equal(r!.name, "אקספרס הובלות");
    assert.equal(r!.certain, true);
  });

  it("flags uncertain when only service line", () => {
    const r = businessNameFromPageTitle("הובלות בירושלים");
    assert.ok(r);
    assert.equal(r!.certain, false);
  });
});

describe("serviceAreaFromCorpus", () => {
  it("suggests Jerusalem from page text", () => {
    assert.deepEqual(
      serviceAreaFromCorpus("שירותי הובלה בירושלים ומחוז ירושלים"),
      ["ירושלים"],
    );
  });
});