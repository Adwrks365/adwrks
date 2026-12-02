import assert from "node:assert/strict";
import test from "node:test";
import { offeringForCustomerQuery } from "./offering-for-query";

test("offeringForCustomerQuery strips embedded business name", () => {
  const offering = offeringForCustomerQuery(
    ["אקספרס הובלות – הובלות דירה"],
    "אקספרס הובלות",
    "he",
  );
  assert.ok(!offering.includes("אקספרס"));
  assert.match(offering, /הובל/);
});