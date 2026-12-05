import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Load DATAFORSEO_* from optional DATAFORSEO_ENV_FILE, then .env.dataforseo, then .env.local (values never logged). */
export function loadDataForSeoEnv(cwd = process.cwd()) {
  const paths = [
    process.env.DATAFORSEO_ENV_FILE,
    join(cwd, ".env.dataforseo"),
    join(cwd, ".env.local"),
  ].filter((p) => typeof p === "string" && p.length > 0);

  for (const file of paths) {
    if (!existsSync(file)) continue;
    const text = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (val === "[SENSITIVE]" || val.length === 0) continue;
      if (process.env[key] === undefined) process.env[key] = val;
    }
  }
}

export function dataForSeoCredentialsReady() {
  return Boolean(
    process.env.DATAFORSEO_LOGIN?.trim() && process.env.DATAFORSEO_PASSWORD?.trim(),
  );
}