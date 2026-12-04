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

  it("returns null when only a service–location line", () => {
    const r = businessNameFromPageTitle("הובלות בירושלים");
    assert.equal(r, null);
  });

  it("returns null for spa SEO headline without brand segment", () => {
    assert.equal(businessNameFromPageTitle("עיסוי ראש יפני ברמת גן"), null);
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