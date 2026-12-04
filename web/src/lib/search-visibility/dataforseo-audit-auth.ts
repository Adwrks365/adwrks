import { timingSafeEqual } from "node:crypto";

/** Preview / development only — never production. */
export function dataForSeoAuditRouteAllowed(): boolean {
  if (process.env.DATAFORSEO_AUDIT_ENABLED !== "1") return false;
  const env = process.env.VERCEL_ENV ?? process.env.NODE_ENV;
  if (env === "production") return false;
  return true;
}

export function authorizeDataForSeoAuditRequest(request: Request): boolean {
  if (!dataForSeoAuditRouteAllowed()) return false;
  const expected = process.env.DATAFORSEO_AUDIT_SECRET?.trim();
  if (!expected) return false;
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return false;
  const token = header.slice("Bearer ".length).trim();
  if (token.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(token, "utf8"), Buffer.from(expected, "utf8"));
  } catch {
    return false;
  }
}