import test from "node:test";
import assert from "node:assert/strict";
import {
  adminProfileMatchesDeploymentLane,
  isAgencyAdminRecoveryRole,
} from "./profile-env-lane";

test("profile env lane must match deployment lane", () => {
  const prev = process.env.AGENCY_DATA_LANE;
  process.env.AGENCY_DATA_LANE = "preview";
  assert.equal(adminProfileMatchesDeploymentLane("preview"), true);
  assert.equal(adminProfileMatchesDeploymentLane("prod"), false);
  process.env.AGENCY_DATA_LANE = "prod";
  assert.equal(adminProfileMatchesDeploymentLane("prod"), true);
  assert.equal(adminProfileMatchesDeploymentLane("staging"), false);
  process.env.AGENCY_DATA_LANE = prev;
});

test("recovery role allowlist", () => {
  assert.equal(isAgencyAdminRecoveryRole("admin"), true);
  assert.equal(isAgencyAdminRecoveryRole("manager"), true);
  assert.equal(isAgencyAdminRecoveryRole("viewer"), false);
  assert.equal(isAgencyAdminRecoveryRole(""), false);
});