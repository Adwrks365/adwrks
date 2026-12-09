/**
 * Wave 2 security QA — run against local production server.
 * Usage: QA_BASE_URL=http://127.0.0.1:3470 node scripts/qa-wave2-security.mjs
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3470";
/** When Next runs inside Docker, server-side fetches must use in-container origin (e.g. http://127.0.0.1:3000). */
const LOOPBACK_ORIGIN = process.env.QA_LOOPBACK_ORIGIN || BASE;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.join(__dirname, "..");

function fail(msg) {
  console.error("WAVE2_SECURITY_FAIL", msg);
  process.exit(1);
}

async function post(pathname, body) {
  const res = await fetch(`${BASE}${pathname}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function get(pathname) {
  const res = await fetch(`${BASE}${pathname}`);
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

function runUnitProductionFixtureBlock() {
  return new Promise((resolve, reject) => {
    const child = spawn("npx", ["--yes", "tsx", "--test", "src/lib/pagespeed/validate-url.test.ts"], {
      cwd: webRoot,
      env: { ...process.env },
      shell: true,
    });
    let err = "";
    child.stderr.on("data", (d) => {
      err += d;
    });
    child.on("close", (code) => {
      if (code !== 0) reject(new Error(err || `validate-url tests exit ${code}`));
      else resolve();
    });
  });
}

async function main() {
  await runUnitProductionFixtureBlock();

  const loopbackFixture = `${LOOPBACK_ORIGIN}/site-check-sample/wave2/ga4-only/`;
  const { res: okRes, data: okData } = await post("/api/tracking-tags/", { url: loopbackFixture });
  if (!okRes.ok || !okData.ok) fail(`QA loopback fixture should work outside production (status ${okRes.status})`);

  for (const url of [
    "http://169.254.169.254/latest/meta-data/",
    "http://127.0.0.1/",
    "http://localhost/admin",
    "http://10.0.0.1/",
    "http://192.168.0.1/",
    "file:///etc/passwd",
  ]) {
    const { res, data } = await post("/api/tracking-tags/", { url });
    if (res.status === 200 && data.ok) fail(`SSRF accepted ${url}`);
  }

  const redirectUrl = `${LOOPBACK_ORIGIN}/site-check-sample/wave2/redirect-metadata/`;
  const { data: redData } = await post("/api/tracking-tags/", { url: redirectUrl });
  if (redData.ok) fail("redirect to metadata must not yield ok scan");

  const { res: getRes, data: getData } = await get("/api/tracking-tags/");
  if (!getRes.ok || !getData.ok) fail("GET quota failed");
  if (getData.scans !== "POST only") fail("GET must not trigger scans");

  const htmlProbe = await post("/api/tracking-tags/", { url: loopbackFixture });
  const evidence = htmlProbe.data.report?.systems?.flatMap((s) => s.evidence ?? []) ?? [];
  const joined = JSON.stringify(evidence);
  if (joined.length > 2000 || /<script|onerror=/i.test(joined)) {
    fail("evidence payloads must stay short and non-HTML");
  }

  console.log("WAVE2_SECURITY_OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});