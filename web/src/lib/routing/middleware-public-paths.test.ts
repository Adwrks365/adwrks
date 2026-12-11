import assert from "node:assert/strict";
import test from "node:test";
import { isProfessionalAuditPublicReportPath } from "./middleware-public-paths";
import { isRoutablePathname } from "./routable-path-index";

test("public audit report path is not in static routable index", () => {
  const sample = "/report/audit/a1b2c3d4e5f6789012345678901234/";
  assert.equal(isRoutablePathname(sample), false);
  assert.equal(isProfessionalAuditPublicReportPath(sample), true);
});

test("public audit report path matcher tolerates missing trailing slash", () => {
  assert.equal(isProfessionalAuditPublicReportPath("/report/audit/abc"), true);
  assert.equal(isProfessionalAuditPublicReportPath("/report/other/"), false);
});