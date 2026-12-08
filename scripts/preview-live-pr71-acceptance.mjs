/**
 * PR #71 Preview live acceptance (QA lane, real budget) — uses `vercel curl` for SSO bypass.
 * Requires: logged-in Vercel CLI, PREVIEW_BASE, optional DATAFORSEO_* in env for balance preflight.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "migration-audit", "site-check");
mkdirSync(OUT_DIR, { recursive: true });

const PREVIEW_BASE = (process.env.PREVIEW_BASE ?? process.env.PREVIEW_URL ?? "")
  .replace(/\/$/, "");
const SITES = (
  process.env.PREVIEW_LIVE_SITES ??
  "https://express-hovalot.co.il/,https://adwrks.co.il/,https://sov-spa.co.il/"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

if (!PREVIEW_BASE) {
  console.error("Set PREVIEW_BASE");
  process.exit(1);
}

function vercelCurl(path, { method = "GET", body } = {}) {
  const url = `${PREVIEW_BASE}${path}`;
  let bodyFile;
  const parts = ["npx", "vercel@latest", "curl", JSON.stringify(url), "--yes"];
  if (method !== "GET") parts.push("-X", method);
  parts.push("-H", JSON.stringify("Content-Type: application/json"));
  if (body != null) {
    bodyFile = join(tmpdir(), `pr71-vercel-curl-${process.pid}-${Date.now()}.json`);
    writeFileSync(bodyFile, JSON.stringify(body), "utf8");
    parts.push("--data-binary", JSON.stringify(`@${bodyFile}`));
  }
  const run = spawnSync(parts.join(" "), {
    encoding: "utf8",
    cwd: join(ROOT, "web"),
    maxBuffer: 50 * 1024 * 1024,
    shell: true,
  });
  if (bodyFile) {
    try {
      unlinkSync(bodyFile);
    } catch {
      /* ignore */
    }
  }
  const raw = (run.stdout ?? "") + (run.stderr ?? "");
  let json = extractJsonObject(raw);
  if (!json) {
    json = { parseError: true, rawHead: raw.slice(0, 400) };
  }
  return { ok: run.status === 0 && json?.ok !== false, status: run.status, json, rawHead: raw.slice(0, 300) };
}

function extractJsonObject(raw) {
  const jsonStart = raw.indexOf("{");
  if (jsonStart < 0) return null;
  let depth = 0;
  for (let i = jsonStart; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(raw.slice(jsonStart, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

async function dataForSeoBalance() {
  const login = process.env.DATAFORSEO_LOGIN?.trim();
  const password = process.env.DATAFORSEO_PASSWORD?.trim();
  if (!login || !password) return { ok: false, reason: "missing_credentials" };
  const auth = Buffer.from(`${login}:${password}`).toString("base64");
  const res = await fetch("https://api.dataforseo.com/v3/appendix/user_data", {
    headers: { Authorization: `Basic ${auth}` },
    signal: AbortSignal.timeout(20_000),
  });
  const json = await res.json();
  const balance = json?.tasks?.[0]?.result?.[0]?.money?.balance;
  return { ok: true, balanceUsd: typeof balance === "number" ? balance : null, httpStatus: res.status };
}

function summarizeVisibility(vis) {
  if (!vis || vis.ok === false) return { ok: false, message: vis?.message, reason: vis?.reason };
  const rows = vis.googleSearch?.rows ?? [];
  return {
    ok: true,
    checkId: vis.checkId,
    isDemoData: vis.isDemoData,
    profile: {
      name: vis.profile?.businessName,
      domain: vis.profile?.domain,
      services: vis.profile?.offerings?.slice?.(0, 5),
      areas: vis.profile?.serviceAreas?.slice?.(0, 3),
    },
    googlePhrases: vis.googlePhrasesChecked,
    organic: rows.map((r) => ({
      query: r.query,
      position: r.organicPosition,
      depth: r.organicDepthChecked,
      aiStatus: r.aiStatus,
      partialError: r.partialError ?? null,
    })),
    competitors: vis.competitorSnapshot?.slice?.(0, 5) ?? vis.googleSearch?.competitors?.slice?.(0, 5),
    publicProfiles: vis.profilePresenceCounts,
    publicProfileSearchCompleted: vis.publicProfileSearchCompleted,
    aiQueries: (vis.aiQueries ?? []).map((q) => ({
      kind: q.kind,
      mentioned: q.businessMentioned,
      cited: q.officialSiteCited,
      verdict: q.verdict,
      provider: q.provider,
      citations: (q.citations ?? []).length,
    })),
    domainAuthority: vis.domainAuthority?.available,
    backlinksNote: vis.domainAuthority?.note?.slice?.(0, 80),
    usage: vis.visibilityUsage,
    recommendationsCount: vis.recommendations?.length,
    partial: Boolean(vis.partialResults || vis.googleSearch?.partial),
  };
}

function supabaseQuery(sql) {
  const sqlFile = join(tmpdir(), `pr71-ledger-${process.pid}-${Date.now()}.sql`);
  writeFileSync(sqlFile, sql, "utf8");
  const npxBin =
    process.platform === "win32"
      ? join(process.env.ProgramFiles ?? "C:\\Program Files", "nodejs", "npx.cmd")
      : "npx";
  const run = spawnSync(
    npxBin,
    ["supabase@latest", "db", "query", "--remote", "--read-only", "--yes", "-f", sqlFile],
    { encoding: "utf8", cwd: join(ROOT, "web") },
  );
  try {
    unlinkSync(sqlFile);
  } catch {
    /* ignore */
  }
  return run;
}

async function ledgerSnapshot() {
  const sqlLedger =
    "select lane, day, micros_used, micros_pending, full_checks from visibility_daily_ledger order by day desc, lane limit 6";
  const sqlTool =
    "select tool_id, day, micros_used from visibility_tool_daily order by day desc limit 4";
  const sqlCharges =
    "select provider, task_id, micros, created_at from visibility_api_charges order by created_at desc limit 25";
  const run = supabaseQuery(sqlLedger);
  const tool = supabaseQuery(sqlTool);
  const charges = supabaseQuery(sqlCharges);
  return {
    ledgerStdout: run.stdout?.slice(-1200),
    toolStdout: tool.stdout?.slice(-600),
    chargesStdout: charges.stdout?.slice(-2000),
  };
}

const report = {
  at: new Date().toISOString(),
  previewBase: PREVIEW_BASE,
  commitSha: process.env.PREVIEW_COMMIT_SHA ?? "eb6a3fe1f95cda57d55356965595ec6488ca334b",
  previewDeploymentId: process.env.PREVIEW_DEPLOYMENT_ID ?? "dpl_FMjb6Lrvh2f8YABNwcqkCh44nWoi",
  balanceBefore: await dataForSeoBalance(),
  sites: [],
  cache: null,
  ledger: null,
};

for (const siteUrl of SITES) {
  const t0 = Date.now();
  const scan = vercelCurl("/api/site-check/", {
    method: "POST",
    body: { url: siteUrl, locale: "he" },
  });
  const scanMs = Date.now() - t0;
  const siteReport = scan.json;
  const entry = {
    siteUrl,
    scan: {
      httpOk: scan.ok,
      ok: siteReport?.ok,
      ms: scanMs,
      inputUrl: siteReport?.inputUrl,
      pagesOk: siteReport?.pages?.filter((p) => p.status === "ok")?.length,
      profileName: siteReport?.businessProfile?.businessName,
      parseError: Boolean(scan.json?.parseError),
    },
    visibility: null,
  };
  if (siteReport?.ok && siteReport?.businessProfile) {
    const t1 = Date.now();
    const vis = vercelCurl("/api/business-visibility/", {
      method: "POST",
      body: {
        locale: "he",
        siteReport,
        profile: siteReport.businessProfile,
        googleQueries:
          siteReport.suggestedSearchPhrases?.map((p) => p.text)?.filter(Boolean)?.slice(0, 3) ??
          [],
      },
    });
    entry.visibility = {
      ms: Date.now() - t1,
      httpOk: vis.ok,
      ...summarizeVisibility(vis.json),
      parseError: Boolean(vis.json?.parseError),
    };
  }
  report.sites.push(entry);
  writeFileSync(join(OUT_DIR, "PREVIEW_LIVE_PR71_PARTIAL.json"), JSON.stringify(report, null, 2));
}

// Cache: repeat first successful site
const firstOk = report.sites.find((s) => s.visibility?.ok && s.scan?.ok);
if (firstOk) {
  const scan2 = vercelCurl("/api/site-check/", {
    method: "POST",
    body: { url: firstOk.siteUrl, locale: "he" },
  });
  if (scan2.json?.ok) {
    const t0 = Date.now();
    const vis2 = vercelCurl("/api/business-visibility/", {
      method: "POST",
      body: {
        locale: "he",
        siteReport: scan2.json,
        profile: scan2.json.businessProfile,
        googleQueries:
          scan2.json.suggestedSearchPhrases?.map((p) => p.text)?.filter(Boolean)?.slice(0, 3) ??
          [],
      },
    });
    report.cache = {
      siteUrl: firstOk.siteUrl,
      ms: Date.now() - t0,
      ...summarizeVisibility(vis2.json),
      note: "second run within cache TTL — expect lower DFS charges in ledger",
    };
  }
}

report.balanceAfter = await dataForSeoBalance();
report.ledger = await ledgerSnapshot();

const outPath = join(OUT_DIR, "PREVIEW_LIVE_PR71_ACCEPTANCE.json");
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log("PREVIEW_LIVE_PR71_WRITTEN", outPath);
console.log(JSON.stringify({ sites: report.sites.map((s) => ({ url: s.siteUrl, scan: s.scan?.ok, vis: s.visibility?.ok })) }, null, 2));