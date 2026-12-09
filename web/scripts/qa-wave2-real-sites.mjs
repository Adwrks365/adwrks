/**
 * Limited real-site scans (no paid APIs). Writes JSON summary to stdout.
 * Usage: QA_BASE_URL=http://127.0.0.1:3470 node scripts/qa-wave2-real-sites.mjs
 */
const BASE = process.env.QA_BASE_URL || "http://127.0.0.1:3470";

const SITES = [
  "https://adwrks.co.il/",
  "https://express-hovalot.co.il/",
  "https://sov-spa.co.il/",
];

async function post(api, url) {
  const t0 = Date.now();
  const res = await fetch(`${BASE}${api}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  const data = await res.json();
  return { ms: Date.now() - t0, status: res.status, data };
}

function summarizeTags(report) {
  if (!report?.systems) return null;
  return report.systems
    .filter((s) => s.status === "detected" || s.status === "partial")
    .map((s) => ({
      id: s.id,
      status: s.status,
      publicId: s.publicId,
      evidence: (s.evidence ?? []).map((e) => e.summary).slice(0, 2),
    }));
}

async function main() {
  const out = [];
  for (const url of SITES) {
    const tags = await post("/api/tracking-tags/", url);
    const leads = await post("/api/lead-readiness/", url);
    out.push({
      url,
      tags: {
        ok: tags.data.ok,
        ms: tags.ms,
        detected: summarizeTags(tags.data.report),
        reason: tags.data.report?.reason,
      },
      leads: {
        ok: leads.data.ok,
        ms: leads.ms,
        siteKind: leads.data.report?.siteKind,
        channels: leads.data.report?.channels,
        score: leads.data.report?.readinessScore,
        recommendations: leads.data.report?.recommendations?.map((f) => f.titleHe)?.slice(0, 3),
        reason: leads.data.report?.reason,
      },
    });
    await new Promise((r) => setTimeout(r, 800));
  }
  console.log("WAVE2_REAL_SITES_JSON", JSON.stringify(out, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});