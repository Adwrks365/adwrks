import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { planSettlement } from "./settlement";

const reservation = { id: "r1", dayKey: "2026-12-05", reservedUsd: 0.5 };

describe("planSettlement", () => {
  it("releases when no paid calls and run failed", () => {
    const plan = planSettlement(
      { committedUsd: 0, costKnown: true, paidCallsAttempted: false },
      reservation,
      true,
    );
    assert.equal(plan.action, "release");
  });

  it("finalizes full reserve when cost unknown after paid calls", () => {
    const plan = planSettlement(
      { committedUsd: 0.1, costKnown: false, paidCallsAttempted: true },
      reservation,
      false,
    );
    assert.equal(plan.action, "finalize");
    if (plan.action === "finalize") {
      assert.equal(plan.committedUsd, 0.5);
      assert.equal(plan.conservative, true);
    }
  });

  it("finalizes actual when cost known", () => {
    const plan = planSettlement(
      { committedUsd: 0.08, costKnown: true, paidCallsAttempted: true },
      reservation,
      false,
    );
    if (plan.action !== "finalize") assert.fail();
    assert.equal(plan.committedUsd, 0.08);
    assert.equal(plan.conservative, false);
  });

  it("conservative finalize after failure once paid path started", () => {
    const plan = planSettlement(
      { committedUsd: 0, costKnown: false, paidCallsAttempted: true },
      reservation,
      true,
    );
    if (plan.action !== "finalize") assert.fail();
    assert.equal(plan.committedUsd, 0.5);
  });
});