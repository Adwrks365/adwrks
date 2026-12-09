import { createHmac } from "node:crypto";

function quotaSecret(): string | null {
  const candidates = [
    process.env.ADWRKS_SCAN_QUOTA_SECRET,
    process.env.PUBLIC_SCAN_QUOTA_SECRET,
    process.env.SITE_CHECK_USAGE_SECRET,
    process.env.PAGESPEED_USAGE_SECRET,
  ];
  for (const value of candidates) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL?.trim()) {
    return `public-scan-preview:${process.env.VERCEL_URL.trim()}`;
  }
  if (!process.env.VERCEL) return "local-public-scan-quota";
  return null;
}

/** HMAC visitor key — never stores raw IP. */
export function publicScanVisitorKey(request: Request | undefined): string | null {
  const secret = quotaSecret();
  if (!secret) return null;
  const parts: string[] = [];
  if (request) {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const realIp = request.headers.get("x-real-ip")?.trim();
    const vercelIp = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim();
    const ip = vercelIp || forwarded || realIp;
    if (ip) parts.push(`ip:${ip}`);
  }
  if (parts.length === 0) parts.push("anon");
  return createHmac("sha256", secret).update(parts.join("|")).digest("base64url").slice(0, 32);
}