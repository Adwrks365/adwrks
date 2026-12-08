import assert from "node:assert/strict";
import test from "node:test";
import { getPricingCalculatorData } from "./get-pricing-calculator-data";
import { ONETIME_SERVICES } from "./pricing-calculator-data";

test("WebsiteCostProCalculator data path matches ONETIME_SERVICES prices", () => {
  const data = getPricingCalculatorData("he");
  assert.deepEqual(
    data.onetimeServices.map((s) => ({ id: s.id, price: s.price })),
    ONETIME_SERVICES.map((s) => ({ id: s.id, price: s.price })),
  );
});