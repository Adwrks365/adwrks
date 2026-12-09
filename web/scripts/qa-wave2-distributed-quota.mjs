/**
 * Wave 2 distributed quota smoke (memory backend on local prod serve).
 * Cache hit, GET quota, parallel duplicate key → in_flight or cache on local single instance.
 */
const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3470";

function fail(msg) {
  console.error("WAVE2_DISTRIBUTED_QUOTA_FAIL", msg);
  process.exit(1);
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function main() {
  const fixture = `${BASE}/site-check-sample/wave2/ga4-only/`;

  const q0 = await fetch(`${BASE}/api/tracking-tags/`);
  const quota = await q0.json();
  if (!quota.ok || quota.store === "off") fail(`GET quota store=${quota.store}`);
  if (typeof quota.remaining !== "number") fail("GET remaining");

  const first = await post("/api/tracking-tags/", { url: fixture });
  if (!first.res.ok || !first.data.ok) fail(`first scan ${first.res.status} ${first.data.message}`);

  const second = await post("/api/tracking-tags/", { url: fixture });
  if (!second.res.ok || !second.data.cached) fail("second scan should be cache hit");

  const dupKey = Promise.all([
    post("/api/tracking-tags/", { url: `${BASE}/site-check-sample/wave2/gtm-only/` }),
    post("/api/tracking-tags/", { url: `${BASE}/site-check-sample/wave2/gtm-only/` }),
  ]);
  const [a, b] = await dupKey;
  const statuses = new Set([a.res.status, b.res.status]);
  if (!statuses.has(200) && !(statuses.has(503) || statuses.has(429))) {
    fail(`parallel gtm-only unexpected statuses ${[...statuses].join(",")}`);
  }

  console.log("WAVE2_DISTRIBUTED_QUOTA_OK", { store: quota.store, cached: second.data.cached });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});