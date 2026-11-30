import { createHmac, timingSafeEqual } from "node:crypto";
import type { BusinessVisibilityReport } from "./types";

const TTL_MS = 1000 * 60 * 60 * 2;

function secret(): string | null {
  return process.env.SITE_CHECK_USAGE_SECRET?.trim() || process.env.LEAD_CONTEXT_SECRET?.trim() || null;
}

type Payload = {
  checkId: string;
  domain: string;
  market: string;
  leadAppendix: string;
  exp: number;
};

export function signVisibilityLeadContext(report: BusinessVisibilityReport): string | null {
  const key = secret();
  if (!key) return null;
  const payload: Payload = {
    checkId: report.checkId,
    domain: report.profile.domain,
    market: report.profile.targetMarket.label,
    leadAppendix: report.leadAppendix,
    exp: Date.now() + TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", key).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyVisibilityLeadContext(token: string): Payload | null {
  const key = secret();
  if (!key || !token.includes(".")) return null;
  const [body, sig] = token.split(".", 2);
  if (!body || !sig) return null;
  const expected = createHmac("sha256", key).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Payload;
    if (!payload.exp || Date.now() > payload.exp) return null;
    if (!payload.leadAppendix?.trim()) return null;
    return payload;
  } catch {
    return null;
  }
}