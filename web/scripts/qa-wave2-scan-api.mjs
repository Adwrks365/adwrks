/**
 * Wave 2 scan APIs — fixtures + SSRF smoke (local server required).
 * Usage: QA_BASE_URL=http://127.0.0.1:3000 node scripts/qa-wave2-scan-api.mjs
 */
const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const LOOPBACK_ORIGIN = process.env.QA_LOOPBACK_ORIGIN || BASE;

function fail(msg) {
  console.error("WAVE2_API_FAIL", msg);
  process.exit(1);
}

async function postJson(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function main() {
  const ga4Url = `${LOOPBACK_ORIGIN}/site-check-sample/wave2/ga4-only`;
  const { res: tRes, data: tData } = await postJson("/api/tracking-tags/", { url: ga4Url });
  if (!tRes.ok || !tData.ok) fail(`tracking-tags ga4 fixture status ${tRes.status}`);
  const systems = tData.report?.systems ?? [];
  const ga4 = systems.find((s) => s.id === "ga4");
  if (ga4?.status !== "detected") fail(`expected ga4 detected got ${ga4?.status}`);
  const gtm = tData.report?.systems?.find((s) => s.id === "gtm");
  if (gtm?.status === "detected") fail("gtm should not be detected on ga4-only fixture");

  const gtmUrl = `${LOOPBACK_ORIGIN}/site-check-sample/wave2/gtm-only`;
  const { data: gtmData } = await postJson("/api/tracking-tags/", { url: gtmUrl });
  const gtmSys = gtmData.report?.systems?.find((s) => s.id === "gtm");
  if (gtmSys?.status !== "detected") fail(`gtm-only fixture: gtm ${gtmSys?.status}`);

  const leadUrl = `${LOOPBACK_ORIGIN}/site-check-sample/wave2/lead-landing`;
  const { res: lRes, data: lData } = await postJson("/api/lead-readiness/", { url: leadUrl });
  if (!lRes.ok || !lData.ok) fail(`lead-readiness landing status ${lRes.status}`);
  if (!(lData.report?.channels?.length > 0)) fail("lead-landing: expected contact channels");

  const { res: ssrfRes, data: ssrfData } = await postJson("/api/tracking-tags/", {
    url: "http://169.254.169.254/latest/meta-data/",
  });
  if (ssrfRes.status === 200 && ssrfData.ok) fail("SSRF metadata IP must not return ok scan");
  if (ssrfRes.status !== 400 && !(ssrfData.ok === false)) {
    fail(`SSRF metadata expected block/fail, status ${ssrfRes.status}`);
  }

  const qRes = await fetch(`${BASE}/api/tracking-tags/`);
  const q = await qRes.json();
  if (!q.ok || typeof q.remaining !== "number") fail("tracking-tags GET quota");

  console.log("WAVE2_SCAN_API_OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});