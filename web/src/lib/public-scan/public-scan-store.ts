/** Backend for distributed Wave 2 quotas — isolated from visibility_* tables. */
export type PublicScanStoreBackend = "supabase" | "memory" | "off";

/** True only on Vercel preview/production — not when VERCEL_ENV is set locally by mistake. */
export function isPublicScanDeploy(): boolean {
  if (process.env.VERCEL !== "1") return false;
  const env = process.env.VERCEL_ENV;
  return env === "production" || env === "preview";
}

export function publicScanStoreBackend(): PublicScanStoreBackend {
  const toolKill =
    process.env.PUBLIC_WAVE2_SCAN_DISABLED?.trim().toLowerCase() === "1" ||
    process.env.PUBLIC_WAVE2_SCAN_DISABLED?.trim().toLowerCase() === "true";
  if (toolKill) return "off";

  const raw = process.env.PUBLIC_SCAN_STORE?.trim().toLowerCase();
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const supabaseReady = Boolean(url && key);

  if (raw === "off") return "off";
  if (raw === "memory") {
    if (isPublicScanDeploy() && process.env.VERCEL_ENV === "production") return "off";
    return "memory";
  }
  if (raw === "supabase") {
    if (supabaseReady) return "supabase";
    return isPublicScanDeploy() ? "off" : "memory";
  }

  if (isPublicScanDeploy()) {
    return supabaseReady ? "supabase" : "off";
  }
  return "memory";
}

export function publicScanQuotaRequired(): boolean {
  return isPublicScanDeploy() && publicScanStoreBackend() !== "supabase";
}