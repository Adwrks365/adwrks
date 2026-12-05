import assert from "node:assert/strict";
import test from "node:test";
import {
  DATAFORSEO_API_OK,
  dataForSeoTaskFailureReason,
  dataForSeoTaskHasResult,
  readDataForSeoTaskMeta,
} from "./dataforseo-response";

test("readDataForSeoTaskMeta reads API and task layers", () => {
  const meta = readDataForSeoTaskMeta({
    status_code: 40100,
    status_message: "unauthorized",
    tasks: [{ status_code: 40000, status_message: "bad", id: "t-1" }],
  });
  assert.equal(meta.apiStatusCode, 40100);
  assert.equal(meta.taskId, "t-1");
  assert.equal(meta.taskStatusCode, 40000);
});

test("dataForSeoTaskHasResult requires OK status and result row", () => {
  assert.equal(
    dataForSeoTaskHasResult({
      status_code: DATAFORSEO_API_OK,
      tasks: [{ status_code: DATAFORSEO_API_OK, result: [{ items: [] }] }],
    }),
    true,
  );
  assert.equal(
    dataForSeoTaskHasResult({
      status_code: DATAFORSEO_API_OK,
      tasks: [{ status_code: 40501, status_message: "no results", result: [] }],
    }),
    false,
  );
  assert.equal(dataForSeoTaskFailureReason(readDataForSeoTaskMeta({ status_code: 40100 })), "api_40100");
});