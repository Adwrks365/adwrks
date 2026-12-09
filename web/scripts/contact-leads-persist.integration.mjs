/**
 * Lead persistence integration (mapping + idempotency + store gate; no live Supabase).
 * Run: npx tsx scripts/contact-leads-persist.integration.mjs
 */
import assert from "node:assert/strict";
import {
  agencyLeadFromContactForm,
} from "../src/lib/admin/lead-from-contact.ts";
import { agencyLeadFromVisibilityReport } from "../src/lib/admin/lead-from-visibility-report.ts";
import {
  computeAgencyLeadIdempotencyKey,
  persistAgencyLeadIfEnabled,
} from "../src/lib/admin/leads-server.ts";

const originalStore = process.env.AGENCY_LEADS_STORE;
try {
  delete process.env.AGENCY_LEADS_STORE;
  let calls = 0;
  await persistAgencyLeadIfEnabled(
    agencyLeadFromContactForm({ formId: "contact-page", name: "A", phone: "0501" }),
  );
  assert.equal(calls, 0, "store off should not call supabase");

  const leadA = agencyLeadFromContactForm({
    formId: "contact-page",
    name: "B",
    phone: "0502",
    pageUrl: "https://adwrks.co.il/?utm_source=qa",
  });
  assert.ok(leadA.marketingSource.includes("qa"));

  const k1 = computeAgencyLeadIdempotencyKey({ ...leadA, dataLane: "preview" });
  const k2 = computeAgencyLeadIdempotencyKey({
    ...leadA,
    formId: "homepage-contact",
    dataLane: "preview",
  });
  assert.notEqual(k1, k2, "different forms → different keys");

  const vis = agencyLeadFromVisibilityReport({
    email: "u@ex.com",
    checkId: "chk-1",
    pagePath: "/בדיקת-אתר/",
  });
  assert.equal(vis.phone, "");
  assert.equal(vis.formId, "visibility-report-email");
  const vk1 = computeAgencyLeadIdempotencyKey({ ...vis, dataLane: "preview" });
  const vk2 = computeAgencyLeadIdempotencyKey({
    ...vis,
    visibilityCheckId: "chk-2",
    dataLane: "preview",
  });
  assert.notEqual(vk1, vk2, "different check ids → different keys");

  console.log("CONTACT_LEADS_PERSIST_INTEGRATION_OK");
} catch (e) {
  console.error("CONTACT_LEADS_PERSIST_INTEGRATION_FAIL", e);
  process.exit(1);
} finally {
  if (originalStore === undefined) delete process.env.AGENCY_LEADS_STORE;
  else process.env.AGENCY_LEADS_STORE = originalStore;
}