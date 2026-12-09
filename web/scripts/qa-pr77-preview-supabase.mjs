/**
 * PR #77 Preview Supabase quota smoke — requires Vercel CLI SSO (`vercel curl`).
 * Does not disable Deployment Protection. No secrets logged.
 */
import { spawnSync } from "node:child_process";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PREVIEW = (process.env.PREVIEW_BASE || "").replace(/\/$/, "");
if (!PREVIEW) {
  console.error("Set PREVIEW_BASE to the PR preview origin");
  process.exit(1);
}

function vercelCurl(url, { method = "GET", body } = {}) {
  let bodyFile;
  const args = ["vercel@latest", "curl", url, "--yes"];
  if (method !== "GET") args.push("-X", method);
  args.push("-H", "Content-Type: application/json");
  if (body != null) {
    bodyFile = join(tmpdir(), `pr77-preview-${process.pid}.json`);
    writeFileSync(bodyFile, JSON.stringify(body), "utf8");
    args.push("--data-binary", `@${bodyFile}`);
  }
  const run = spawnSync("npx", args, { encoding: "utf8", maxBuffer: 8 * 1024 * 1024, shell: true });
  if (bodyFile) {
    try {
      unlinkSync(bodyFile);
    } catch {
      /* ignore */
    }
  }
  const raw = (run.stdout || "") + (run.stderr || "");
  const json = extractJsonObject(raw);
  if (!json) {
    console.error("PR77_PREVIEW_PARSE_FAIL", raw.slice(0, 280));
    process.exit(1);
  }
  return json;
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

const quota = vercelCurl(`${PREVIEW}/api/tracking-tags/`);
if (!quota.ok || quota.store !== "supabase") {
  console.error("PR77_PREVIEW_QUOTA_FAIL", { ok: quota.ok, store: quota.store });
  process.exit(1);
}

const fixtureUrl = `${PREVIEW}/site-check-sample/wave2/ga4-only/`;
const first = vercelCurl(`${PREVIEW}/api/tracking-tags/`, { method: "POST", body: { url: fixtureUrl } });
if (!first.ok) {
  console.error("PR77_PREVIEW_POST_FAIL", first.message || first);
  process.exit(1);
}
const second = vercelCurl(`${PREVIEW}/api/tracking-tags/`, { method: "POST", body: { url: fixtureUrl } });
if (!second.ok || !second.cached) {
  console.error("PR77_PREVIEW_CACHE_FAIL", { cached: second.cached });
  process.exit(1);
}
if (second.remaining !== first.remaining) {
  console.error("PR77_PREVIEW_QUOTA_ON_CACHE_FAIL", {
    firstRemaining: first.remaining,
    secondRemaining: second.remaining,
  });
  process.exit(1);
}

console.log("PR77_PREVIEW_SUPABASE_OK", {
  store: quota.store,
  limit: quota.limit,
  cached: second.cached,
  remaining: second.remaining,
});