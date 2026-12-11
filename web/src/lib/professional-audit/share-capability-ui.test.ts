import assert from "node:assert/strict";
import test from "node:test";
import {
  isShareActionsDisabled,
  parseShareStoreModeFromApi,
  shareCapabilityLabelHe,
} from "./share-capability-ui";

test("parseShareStoreModeFromApi reads server mode", () => {
  assert.equal(parseShareStoreModeFromApi("sql"), "sql");
  assert.equal(parseShareStoreModeFromApi("disabled"), "disabled");
  assert.equal(parseShareStoreModeFromApi(undefined), "unknown");
});

test("disabled label mentions env not missing SQL install", () => {
  const label = shareCapabilityLabelHe("disabled");
  assert.match(label, /PROFESSIONAL_AUDIT_REPORT_SHARE_SQL/);
  assert.doesNotMatch(label, /התקנת SQL/);
});

test("sql mode enables share actions", () => {
  assert.equal(isShareActionsDisabled("sql", false), false);
  assert.equal(isShareActionsDisabled("loading", false), true);
});