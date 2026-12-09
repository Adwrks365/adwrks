import test from "node:test";
import assert from "node:assert/strict";
import { parseLeadsListQuery } from "./leads-query";

test("parseLeadsListQuery caps page size and passes filters", () => {
  const q = parseLeadsListQuery(
    new URLSearchParams({
      page: "2",
      pageSize: "500",
      status: "new",
      toolId: "visibility_check",
      marketingSource: "google / cpc",
      from: "2026-01-01",
      to: "2026-01-31",
      sort: "updated_at_desc",
      q: "test",
    }),
  );
  assert.equal(q.page, 2);
  assert.equal(q.pageSize, 100);
  assert.equal(q.status, "new");
  assert.equal(q.toolId, "visibility_check");
  assert.equal(q.marketingSource, "google / cpc");
  assert.equal(q.sort, "updated_at_desc");
});