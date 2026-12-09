/**
 * PR #77 production release smoke — read-only pages + one cached scan pair per tool on adwrks.co.il.
 * No forms, no quota exhaustion (uses cache on 2nd POST).
 */
const PROD = (process.env.QA_BASE_URL || "https://adwrks.co.il").replace(/\/$/, "");
const SCAN_URL = "https://adwrks.co.il/";

const PAGES = [
  {
    name: "tags-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%AA%D7%92%D7%99-%D7%9E%D7%93%D7%99%D7%93%D7%94/",
  },
  { name: "tags-en", path: "/en/tools/tracking-tag-checker/" },
  {
    name: "leads-he",
    path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%9E%D7%95%D7%9B%D7%A0%D7%95%D7%AA-%D7%9C%D7%A7%D7%91%D7%9C%D7%AA-%D7%A4%D7%A0%D7%99%D7%95%D7%AA/",
  },
  { name: "leads-en", path: "/en/tools/lead-readiness-checker/" },
  { name: "hub-he", path: "/%D7%9B%D7%9C%D7%99-%D7%91%D7%93%D7%99%D7%A7%D7%94/" },
  { name: "home-he", path: "/" },
];

function fail(msg) {
  console.error("PR77_PROD_FAIL", msg);
  process.exit(1);
}

async function post(path, body) {
  const res = await fetch(`${PROD}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function main() {
  for (const p of PAGES) {
    const res = await fetch(`${PROD}${p.path}`, { redirect: "follow" });
    const html = await res.text();
    if (res.status !== 200) fail(`${p.name} status ${res.status}`);
    if (!html.includes("site-footer-tools")) fail(`${p.name} missing compact footer tools nav`);
    console.log("OK", p.name, res.status);
  }

  const q = await (await fetch(`${PROD}/api/tracking-tags/`)).json();
  if (q.store !== "supabase" || q.limit !== 5) fail(`quota GET ${JSON.stringify(q)}`);

  const t1 = await post("/api/tracking-tags/", { url: SCAN_URL });
  const t2 = await post("/api/tracking-tags/", { url: SCAN_URL });
  if (!t1.data.ok || !t2.data.cached) fail("tracking-tags cache pair");
  const ga4 = t1.data.report?.systems?.find((s) => s.id === "ga4");
  if (!ga4 || ga4.status !== "partial") fail(`ga4 expected partial got ${ga4?.status}`);

  const l1 = await post("/api/lead-readiness/", { url: SCAN_URL });
  const l2 = await post("/api/lead-readiness/", { url: SCAN_URL });
  if (!l1.data.ok || !l2.data.cached) fail("lead-readiness cache pair");
  if (typeof l1.data.report?.readinessScore !== "number") fail("lead score missing");

  console.log("PR77_PROD_RELEASE_OK", {
    store: q.store,
    limits: { visitor: q.limit, tool: q.toolRemaining, combined: q.combinedRemaining },
    ga4: ga4.publicId,
    leadScore: l1.data.report.readinessScore,
    tagsCached: t2.data.cached,
    leadsCached: l2.data.cached,
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});