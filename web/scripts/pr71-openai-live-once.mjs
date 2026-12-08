/**
 * Single Preview visibility run to verify OpenAI path (one site). Uses vercel curl.
 * PREVIEW_BASE=https://adwrks-git-feat-visibility-shared-budget-dataforseo-adwrks.vercel.app
 */
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeFileSync, unlinkSync } from "node:fs";

const PREVIEW_BASE = (process.env.PREVIEW_BASE ?? "").replace(/\/$/, "");
const SITE = process.env.OPENAI_LIVE_SITE ?? "https://sov-spa.co.il/";

if (!PREVIEW_BASE) {
  console.error("Set PREVIEW_BASE");
  process.exit(1);
}

function vercelCurl(path, body) {
  const bodyFile = join(tmpdir(), `pr71-oai-${Date.now()}.json`);
  writeFileSync(bodyFile, JSON.stringify(body), "utf8");
  const parts = [
    "npx vercel@latest curl",
    JSON.stringify(`${PREVIEW_BASE}${path}`),
    "--yes -X POST",
    '-H "Content-Type: application/json"',
    `--data-binary "@${bodyFile}"`,
  ];
  const run = spawnSync(parts.join(" "), {
    encoding: "utf8",
    cwd: join(process.cwd()),
    maxBuffer: 50 * 1024 * 1024,
    shell: true,
  });
  try {
    unlinkSync(bodyFile);
  } catch {
    /* ignore */
  }
  const raw = (run.stdout ?? "") + (run.stderr ?? "");
  const start = raw.indexOf("{");
  let depth = 0;
  for (let i = start; i < raw.length; i++) {
    if (raw[i] === "{") depth++;
    else if (raw[i] === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(raw.slice(start, i + 1));
        } catch {
          return { parseError: true, rawHead: raw.slice(0, 400) };
        }
      }
    }
  }
  return { parseError: true, rawHead: raw.slice(0, 400) };
}

const t0 = Date.now();
const scan = vercelCurl("/api/site-check/", { url: SITE, locale: "he" });
if (!scan?.ok) {
  console.log("OPENAI_LIVE_ONCE_FAIL scan", scan);
  process.exit(1);
}
const t1 = Date.now();
const vis = vercelCurl("/api/business-visibility/", {
  locale: "he",
  siteReport: scan,
  profile: scan.businessProfile,
  googleQueries: scan.suggestedSearchPhrases?.map((p) => p.text)?.filter(Boolean)?.slice(0, 2) ?? [],
});
const t2 = Date.now();

const ai = (vis?.aiQueries ?? []).map((q) => ({
  kind: q.kind,
  verdict: q.verdict,
  rawError: q.rawError,
  citations: (q.citations ?? []).length,
  summaryHead: q.summary?.slice?.(0, 80),
  webSearchCompleted: q.webSearchCompleted,
}));

console.log(
  "OPENAI_LIVE_ONCE",
  JSON.stringify(
    {
      ok: vis?.ok,
      checkId: vis?.checkId,
      partial: vis?.partial,
      ms: { scan: t1 - t0, visibility: t2 - t1 },
      ai,
      usage: vis?.visibilityUsage,
    },
    null,
    2,
  ),
);

process.exit(vis?.ok && ai.some((q) => q.verdict !== "unverified") ? 0 : vis?.ok ? 0 : 1);