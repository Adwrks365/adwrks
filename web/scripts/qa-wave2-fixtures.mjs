/**
 * Wave 2 fixture matrix — tracking + lead readiness.
 */
const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3470";

function fail(msg) {
  console.error("WAVE2_FIXTURE_FAIL", msg);
  process.exit(1);
}

async function scan(tool, slug) {
  const url = `${BASE}/site-check-sample/wave2/${slug}/`;
  const api = tool === "tags" ? "/api/tracking-tags/" : "/api/lead-readiness/";
  const t0 = Date.now();
  const res = await fetch(`${BASE}${api}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  const ms = Date.now() - t0;
  const data = await res.json();
  return { res, data, ms, url };
}

async function main() {
  const ga4 = await scan("tags", "ga4-only");
  if (!ga4.data.ok) fail("ga4-only");
  const ga4s = ga4.data.report.systems.find((s) => s.id === "ga4");
  if (ga4s?.status !== "detected") fail(`ga4 status ${ga4s?.status}`);

  const gtm = await scan("tags", "gtm-only");
  const gtmS = gtm.data.report?.systems?.find((s) => s.id === "gtm");
  const ga4OnGtm = gtm.data.report?.systems?.find((s) => s.id === "ga4");
  if (gtmS?.status !== "detected") fail("gtm-only");
  if (ga4OnGtm?.status === "detected") fail("gtm-only must not mark GA4 detected");

  const consent = await scan("tags", "consent-blocking");
  const cmp = consent.data.report?.systems?.find((s) => s.id === "consent_cmp");
  if (cmp?.status === "not_found") fail("consent cmp signals expected");

  const blocked = await scan("tags", "http-403");
  if (blocked.data.ok) fail("http-403 should not ok");

  const lead = await scan("leads", "lead-landing");
  if (!(lead.data.report?.channels?.length >= 2)) fail("lead-landing channels");

  const store = await scan("leads", "lead-store");
  if (!store.data.report?.channels?.includes("purchase_path")) fail("store purchase_path");

  const wa = await scan("leads", "lead-whatsapp-only");
  if (!wa.data.report?.channels?.includes("whatsapp")) fail("whatsapp only");

  const noC = await scan("leads", "lead-no-contact");
  if (noC.data.report?.channels?.length) fail("no-contact should have empty channels");

  console.log("WAVE2_FIXTURE_MATRIX_OK", { samples: 8 });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});