const BLOCKED_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "[::1]",
  "::1",
  "metadata.google.internal",
  "metadata",
]);

const LOCAL_FIXTURE_PATH = "/site-check-sample";

function isPrivateIpv4(host: string): boolean {
  const parts = host.split(".").map((p) => Number.parseInt(p, 10));
  if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) {
    return false;
  }
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isLoopbackHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  return h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "0:0:0:0:0:0:0:1";
}

/** Vercel production deploy — loopback fixture targets must never be accepted. */
export function isVercelProductionDeploy(): boolean {
  return process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production";
}

export function isSiteCheckFixturePath(pathname: string): boolean {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path.startsWith(LOCAL_FIXTURE_PATH);
}

/**
 * QA fixture URL allowed for normalize (dev / preview / local prod serve only).
 * On Vercel production, localhost + /site-check-sample/ is always rejected.
 */
export function isAllowedFixtureTargetUrl(parsed: URL): boolean {
  if (!isSiteCheckFixturePath(parsed.pathname)) return false;

  const host = parsed.hostname.toLowerCase();

  if (isLoopbackHost(host)) {
    if (isVercelProductionDeploy()) return false;
    return !process.env.VERCEL;
  }

  if (isVercelProductionDeploy()) {
    return false;
  }

  if (process.env.VERCEL_ENV === "preview") {
    const vercelUrl = process.env.VERCEL_URL?.split("/")[0]?.toLowerCase();
    if (vercelUrl && host === vercelUrl) return true;
    if (host.endsWith(".vercel.app")) return true;
  }

  if (host === "adwrks.co.il" || host === "www.adwrks.co.il") {
    return !isVercelProductionDeploy();
  }

  return false;
}

/**
 * @deprecated Use isAllowedFixtureTargetUrl — kept for callers that only checked path+host.
 */
export function isLocalSiteCheckFixtureUrl(parsed: URL): boolean {
  return isAllowedFixtureTargetUrl(parsed);
}

/** DNS pinning skipped only for loopback QA fixtures (never production). */
export function shouldSkipPublicDnsPinning(parsed: URL): boolean {
  if (!isSiteCheckFixturePath(parsed.pathname)) return false;
  if (!isLoopbackHost(parsed.hostname)) return false;
  if (isVercelProductionDeploy()) return false;
  return !process.env.VERCEL;
}

function isPrivateIpv6(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  return h.startsWith("fe80:") || h.startsWith("fc") || h.startsWith("fd");
}

/** Normalize and validate a public http(s) URL for PageSpeed / scan checks. */
export function normalizePageSpeedTargetUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const host = parsed.hostname.toLowerCase();

  if (isAllowedFixtureTargetUrl(parsed)) {
    parsed.hash = "";
    return parsed.toString();
  }

  if (!host || host.endsWith(".local") || BLOCKED_HOSTS.has(host)) {
    return null;
  }

  if (isPrivateIpv4(host) || isLoopbackHost(host)) {
    return null;
  }

  if (host.includes(":") && isPrivateIpv6(host)) {
    return null;
  }

  parsed.hash = "";
  return parsed.toString();
}