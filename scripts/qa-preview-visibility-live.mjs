/**
 * Live acceptance on Preview (needs Vercel Preview env + URL).
 * PREVIEW_BASE=https://adwrks-git-<branch>-adwrks.vercel.app
 * Optional: PREVIEW_BYPASS cookie from Vercel if SSO enabled.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "migration-audit/site-check");
mkdirSync(OUT, { recursive: true });
const BASE = (process.env.PREVIEW_BASE ?? "").replace(/\/$/, "");
const BYPASS = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();

if (!BASE) {
  console.error("Set PREVIEW_BASE");
  process.exit(1);
}

const apiHeaders = {
  "Content-Type": "application/json",
  ...(BYPASS
    ? { "x-vercel-protection-bypass": BYPASS, "x-vercel-set-bypass-cookie": "true" }
    : {}),
};

const scan = await fetch(`${BASE}/api/site-check/`, {
  method: "POST",
  headers: apiHeaders,
  body: JSON.stringify({ url: "https://menofeyhasdai.co.il/", locale: "he" }),
  signal: AbortSignal.timeout(180_000),
});
const scanJson = await scan.json();
if (!scan.ok || !scanJson.ok) {
  console.log(JSON.stringify({ ok: false, step: "scan", status: scan.status, scanJson }, null, 2));
  process.exit(1);
}

const visRes = await fetch(`${BASE}/api/business-visibility/`, {
  method: "POST",
  headers: apiHeaders,
  body: JSON.stringify({ locale: "he", siteReport: scanJson, profile: scanJson.businessProfile }),
  signal: AbortSignal.timeout(180_000),
});
const vis = await visRes.json();

const discovery = vis.aiQueries?.filter((q) => q.kind !== "brand_recognition") ?? [];
const report = {
  at: new Date().toISOString(),
  base: BASE,
  scanOk: true,
  visibilityOk: vis.ok && vis.checkId,
  isDemoData: vis.isDemoData,
  googleRows: vis.googleSearch?.rows?.map((r) => ({
    query: r.query,
    position: r.organicPosition,
    url: r.organicUrl,
    depth: r.organicDepthChecked,
    partialError: r.partialError,
    aiStatus: r.aiStatus,
  })),
  googlePhrases: vis.googlePhrasesChecked,
  aiDiscovery: discovery.map((q) => ({
    query: q.query,
    mentioned: q.businessMentioned,
    cited: q.officialSiteCited,
    citations: q.citations?.slice(0, 4),
    provider: q.provider,
    verdict: q.verdict,
  })),
  usage: vis.visibilityUsage,
  leadAppendixHead: vis.leadAppendix?.split("\n").slice(0, 12),
  recommendations: vis.recommendations,
  insight: vis.primaryInsight,
};

writeFileSync(join(OUT, "PREVIEW_VISIBILITY_LIVE.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));