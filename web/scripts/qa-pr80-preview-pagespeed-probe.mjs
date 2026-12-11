/**
 * PageSpeed availability probe (no secret output). Preview URL or QA_BASE_URL.
 */
import { assertQaBaseReachable } from "./qa-fetch-guard.mjs";

const BASE = (process.env.QA_PREVIEW_URL || process.env.QA_BASE_URL || "").replace(/\/$/, "");
if (!BASE) {
  console.error("QA_PREVIEW_URL or QA_BASE_URL required");
  process.exit(2);
}

await assertQaBaseReachable(BASE);

const res = await fetch(`${BASE}/api/pagespeed`, { method: "GET", redirect: "manual" });
const text = await res.text();
let body;
try {
  body = JSON.parse(text);
} catch {
  body = { raw: text.slice(0, 120) };
}

const configured = !(res.status === 503 && body?.message === "unavailable");
console.log("PR80_PAGESPEED_PROBE", {
  base: BASE,
  status: res.status,
  configuredHint: configured ? "key_or_route_ok" : "not_configured",
  limit: body?.limit ?? null,
});
if (!configured) process.exit(1);
console.log("PR80_PAGESPEED_PROBE_OK");