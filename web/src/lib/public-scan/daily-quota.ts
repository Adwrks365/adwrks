import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export type DailyUsage = { limit: number; remaining: number; used: number };

type UsagePayload = { date: string; count: number };
type IpBucket = { date: string; count: number };

function utcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function isProductionDeploy(): boolean {
  return process.env.VERCEL_ENV === "production";
}

/** Cookie-only limits are bypassable; enforce IP bucket on Vercel deploys. */
function enforceIpQuota(): boolean {
  return process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview";
}

function getSecret(): string | null {
  const candidates = [
    process.env.SITE_CHECK_USAGE_SECRET,
    process.env.PAGESPEED_USAGE_SECRET,
    process.env.ARTICLE_RATING_VOTER_SECRET,
    process.env.PAGESPEED_API_KEY,
  ];
  for (const value of candidates) {
    const trimmed = value?.trim();
    if (trimmed) return trimmed;
  }
  if (process.env.VERCEL_ENV === "preview") {
    const host = process.env.VERCEL_URL?.trim();
    if (host) return `public-scan-preview:${host}`;
  }
  if (process.env.NODE_ENV !== "production") return "dev-public-scan-usage";
  if (!process.env.VERCEL) return "local-public-scan-usage";
  return null;
}

function ipStore(): Map<string, IpBucket> {
  const globalRef = globalThis as typeof globalThis & {
    __adwrksPublicScanIpQuota?: Map<string, IpBucket>;
  };
  if (!globalRef.__adwrksPublicScanIpQuota) {
    globalRef.__adwrksPublicScanIpQuota = new Map();
  }
  return globalRef.__adwrksPublicScanIpQuota;
}

function clientIpKey(request: Request | undefined, secret: string): string | null {
  if (!request) return null;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const direct = request.headers.get("x-real-ip")?.trim();
  const ip = forwarded || direct;
  if (!ip) return null;
  return createHmac("sha256", secret).update(ip).digest("base64url").slice(0, 24);
}

function readIpUsed(key: string | null, today: string): number {
  if (!key) return 0;
  const bucket = ipStore().get(key);
  if (!bucket || bucket.date !== today) return 0;
  return bucket.count;
}

function writeIpUsed(key: string | null, today: string, count: number): void {
  if (!key) return;
  ipStore().set(key, { date: today, count });
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function encodeUsage(payload: UsagePayload, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

function decodeUsage(value: string, secret: string): UsagePayload | null {
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = sign(body, secret);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as UsagePayload;
    if (typeof parsed.date !== "string" || typeof parsed.count !== "number" || parsed.count < 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

export type DailyQuotaConfig = {
  cookieName: string;
  limit: number;
  cookieMaxAgeSec: number;
  logLabel: string;
};

export function createDailyQuota(config: DailyQuotaConfig) {
  async function readUsage(request?: Request): Promise<DailyUsage | null> {
    const secret = getSecret();
    if (!secret) {
      console.error(`[${config.logLabel}] quota secret missing`);
      return null;
    }
    const today = utcDateKey();
    let raw: string | undefined;
    try {
      raw = (await cookies()).get(config.cookieName)?.value;
    } catch {
      if (process.env.VERCEL_ENV === "preview") return { limit: config.limit, remaining: config.limit, used: 0 };
      return null;
    }
    const usage = raw ? decodeUsage(raw, secret) : null;
    const cookieUsed =
      usage && usage.date === today ? Math.min(usage.count, config.limit) : 0;
    const ipUsed = enforceIpQuota() ? readIpUsed(clientIpKey(request, secret), today) : 0;
    const used = enforceIpQuota()
      ? Math.min(Math.max(cookieUsed, ipUsed), config.limit)
      : Math.min(cookieUsed, config.limit);
    return { limit: config.limit, remaining: Math.max(0, config.limit - used), used };
  }

  async function consume(request?: Request): Promise<DailyUsage | null> {
    const secret = getSecret();
    if (!secret) return null;
    const current = await readUsage(request);
    if (!current || current.remaining <= 0) return null;

    const today = utcDateKey();
    const nextCount = current.used + 1;
    const ipEnforced = enforceIpQuota();
    const ipKey = clientIpKey(request, secret);
    if (ipEnforced) writeIpUsed(ipKey, today, nextCount);

    try {
      (await cookies()).set(
        config.cookieName,
        encodeUsage({ date: today, count: nextCount }, secret),
        {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: config.cookieMaxAgeSec,
        },
      );
    } catch {
      if (ipEnforced && !ipKey) return null;
    }

    return {
      limit: current.limit,
      remaining: Math.max(0, current.limit - nextCount),
      used: nextCount,
    };
  }

  return { readUsage, consume };
}