import { createHmac } from "node:crypto";

export function visibilityVisitorKey(request: Request | undefined, secret: string, cookieToken?: string): string {
  const parts: string[] = [];
  if (cookieToken?.trim()) parts.push(`cookie:${cookieToken.trim()}`);
  if (request) {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    const direct = request.headers.get("x-real-ip")?.trim();
    const ip = forwarded || direct;
    if (ip) parts.push(`ip:${ip}`);
  }
  if (parts.length === 0) parts.push("anonymous");
  return createHmac("sha256", secret).update(parts.join("|")).digest("base64url").slice(0, 32);
}