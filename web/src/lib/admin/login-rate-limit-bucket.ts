import { createHash } from "node:crypto";

export function loginRateLimitBucketKey(ip: string, email: string): string {
  const day = new Date().toISOString().slice(0, 10);
  const raw = `${day}|${ip}|${email.trim().toLowerCase()}`;
  return createHash("sha256").update(raw).digest("hex").slice(0, 48);
}