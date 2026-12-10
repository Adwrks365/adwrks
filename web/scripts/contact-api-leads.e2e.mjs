/**
 * Contact + visibility CRM E2E (env-gated mocks; no live Resend/Supabase prod).
 * Run: npx tsx scripts/contact-api-leads.e2e.mjs
 */
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

function resetCapture() {
  globalThis.__adwrksE2eCrmUpserts = [];
}

function captures() {
  return globalThis.__adwrksE2eCrmUpserts ?? [];
}

async function drainAfter(ms = 2500) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    await new Promise((r) => setTimeout(r, 40));
  }
}

const validContact = {
  name: "QA Lead",
  phone: "0509998877",
  email: "contact-e2e@adwrks.test",
  message: "הודעה",
  privacyConsent: true,
  formId: "contact-page",
  pagePath: "/contact-us/",
  pageUrl: "https://adwrks.co.il/contact-us/",
};

async function main() {
  process.env.AGENCY_DATA_LANE = "preview";
  process.env.RESEND_API_KEY = "re_mock";
  process.env.CONTACT_FORM_FROM = "QA <qa@test>";
  process.env.AGENCY_ADMIN_PASSWORD_RECOVERY = "1";
  process.env.SUPABASE_URL = "http://127.0.0.1:54321";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJmock";
  process.env.AGENCY_LEADS_STORE = "supabase";
  process.env.AGENCY_LEADS_E2E_CAPTURE = "1";
  process.env.CONTACT_FORM_E2E_MOCK = "ok";
  process.env.SITE_CHECK_USAGE_SECRET = "pr74-e2e-report-email-secret";

  const { POST: contactPost } = await import("../src/app/api/contact/route.ts");

  resetCapture();
  process.env.AGENCY_LEADS_E2E_SIMULATE = "ok";
  let res = await contactPost(
    new Request("https://adwrks.co.il/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validContact),
    }),
  );
  assert.equal(res.status, 200);
  assert.equal(captures().length, 1);
  assert.equal(captures()[0].row.form_id, "contact-page");
  assert.equal(captures()[0].row.data_lane, "preview");

  resetCapture();
  process.env.CONTACT_FORM_E2E_MOCK = "fail";
  res = await contactPost(
    new Request("https://adwrks.co.il/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validContact),
    }),
  );
  await drainAfter();
  assert.equal(res.status, 502);
  assert.equal(captures().length, 0);
  process.env.CONTACT_FORM_E2E_MOCK = "ok";

  resetCapture();
  delete process.env.AGENCY_LEADS_STORE;
  res = await contactPost(
    new Request("https://adwrks.co.il/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validContact),
    }),
  );
  await drainAfter();
  assert.equal(res.status, 200);
  assert.equal(captures().length, 0);
  process.env.AGENCY_LEADS_STORE = "supabase";

  resetCapture();
  await contactPost(
    new Request("https://adwrks.co.il/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validContact),
    }),
  );
  await drainAfter();
  await contactPost(
    new Request("https://adwrks.co.il/api/contact/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...validContact, formId: "homepage-contact" }),
    }),
  );
  await drainAfter();
  assert.equal(captures().length, 2);
  assert.notEqual(captures()[0].row.idempotency_key, captures()[1].row.idempotency_key);

  const { persistAgencyLeadIfEnabled } = await import("../src/lib/admin/leads-server.ts");
  resetCapture();
  process.env.AGENCY_LEADS_E2E_SIMULATE = "error";
  const errLogs = [];
  const origErr = console.error;
  console.error = (...a) => errLogs.push(a.join(" "));
  await persistAgencyLeadIfEnabled({
    fullName: "PII",
    phone: "0501234567",
    email: "secret@ex.com",
    sourceLabel: "x",
    formId: "contact-page",
    formLabelHe: "f",
    serviceLabelHe: "s",
    marketingSource: "d",
    locale: "he",
    dataLane: "preview",
  });
  console.error = origErr;
  const logJoin = errLogs.join("\n");
  assert.match(logJoin, /persist_supabase_error/);
  assert.doesNotMatch(logJoin, /0501234567/);
  assert.doesNotMatch(logJoin, /secret@ex.com/);

  resetCapture();
  process.env.AGENCY_LEADS_E2E_SIMULATE = "slow";
  const t0 = Date.now();
  await persistAgencyLeadIfEnabled({
    fullName: "T",
    phone: "0502",
    sourceLabel: "x",
    formId: "f",
    formLabelHe: "f",
    serviceLabelHe: "s",
    marketingSource: "d",
    locale: "he",
    dataLane: "preview",
  });
  assert.ok(Date.now() - t0 < 14_500);
  process.env.AGENCY_LEADS_E2E_SIMULATE = "ok";

  const { signReportEmail } = await import("../src/lib/business-visibility/report-email-snapshot.ts");
  const SNAP = {
    v: 1,
    checkId: "e2e11111-2222-3333-4444-555555555551",
    locale: "he",
    checkedAt: "2026-12-10T08:00:00.000Z",
    businessName: "עסק בדיקה",
    domain: "example-qa.test",
    homeUrl: "https://example-qa.test/",
    locationLabel: "תל אביב",
    services: ["שירות"],
    summary: "סיכום ארוך שלא אמור להישמר בליד",
    isDemoData: true,
    partial: false,
    organic: [],
    aiOverviewSummary: "",
    aiOverviews: [],
    openAi: { headline: "", answers: [] },
    organicSamplingNote: null,
    profiles: [],
    possibleProfiles: [],
    profileCounts: { linkedFromSite: 0, verifiedPublicMentions: 0, possibleMatches: 0, externalWebMentions: 0 },
    publicProfileSearchCompleted: true,
    publicProfileSearchPartial: false,
    externalWebMentions: [],
    domainAuthority: { available: false, note: "e2e" },
    siteHealth: { score: 80, pagesLine: "e2e pages" },
    recommendations: [],
  };
  const token = signReportEmail(SNAP);
  assert.ok(token, "signed report token required for E2E");
  const { POST: vPost } = await import("../src/app/api/visibility-report-email/route.ts");
  const mockDir = await mkdtemp(path.join(os.tmpdir(), "adwrks-report-e2e-"));
  process.env.REPORT_EMAIL_MOCK_DIR = mockDir;
  delete process.env.REPORT_EMAIL_E2E_MOCK;

  resetCapture();
  res = await vPost(
    new Request("https://adwrks.co.il/api/visibility-report-email/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        referer: "https://adwrks.co.il/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/",
      },
      body: JSON.stringify({
        email: "visibility-e2e@adwrks.test",
        privacyConsent: true,
        snapshot: SNAP,
        token,
      }),
    }),
  );
  assert.equal(res.status, 200);
  assert.equal(captures().length, 1);
  assert.equal(captures()[0].row.phone, "");
  assert.equal(captures()[0].row.form_id, "visibility-report-email");
  assert.equal(captures()[0].row.source_label, "visibility-report-email");
  assert.equal(captures()[0].row.visibility_check_id, SNAP.checkId);
  assert.doesNotMatch(JSON.stringify(captures()[0].row), /סיכום ארוך/);

  const SNAP_FAIL = { ...SNAP, checkId: "e2e22222-2222-3333-4444-555555555552" };
  const tokenFail = signReportEmail(SNAP_FAIL);
  assert.ok(tokenFail);
  resetCapture();
  delete process.env.REPORT_EMAIL_MOCK_DIR;
  process.env.REPORT_EMAIL_E2E_MOCK = "fail";
  res = await vPost(
    new Request("https://adwrks.co.il/api/visibility-report-email/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "v2@adwrks.test",
        privacyConsent: true,
        snapshot: SNAP_FAIL,
        token: tokenFail,
      }),
    }),
  );
  await drainAfter();
  assert.equal(res.status, 503);
  assert.equal(captures().length, 0);

  resetCapture();
  process.env.REPORT_EMAIL_MOCK_DIR = mockDir;
  delete process.env.REPORT_EMAIL_E2E_MOCK;
  res = await vPost(
    new Request("https://adwrks.co.il/api/visibility-report-email/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "dup@adwrks.test", privacyConsent: true, snapshot: SNAP, token }),
    }),
  );
  await drainAfter();
  const dupJson = await res.json();
  assert.equal(dupJson.alreadySent, true);
  assert.equal(captures().length, 0);

  const { checkAdminLoginRateLimit } = await import("../src/lib/admin/login-rate-limit.ts");
  delete process.env.ADWRKS_E2E_MOCK_ADMIN_RPC;
  delete process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_URL = "https://zdtdypwndphsytdsckto.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "invalid-e2e-service-role-key";
  const rate = await checkAdminLoginRateLimit("login:unreachable-e2e");
  assert.equal(rate.ok, false);
  assert.equal(rate.status, "unavailable");

  const { POST: forgotPost } = await import("../src/app/api/admin/forgot-password/route.ts");
  process.env.SUPABASE_URL = "http://127.0.0.1:54321";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "eyJmock";
  process.env.ADWRKS_E2E_MOCK_ADMIN_RPC = "allow";
  res = await forgotPost(
    new Request("https://adwrks.co.il/api/admin/forgot-password/", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.9" },
      body: JSON.stringify({ email: "unknown@adwrks.test" }),
    }),
  );
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.match(body.message, /אם כתובת האימייל קיימת/);

  console.log("CONTACT_API_LEADS_E2E_OK");
}

main().catch((e) => {
  console.error("CONTACT_API_LEADS_E2E_FAIL", e);
  process.exit(1);
});