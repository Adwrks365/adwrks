import { buildAdminTrustedOrigins } from "./admin-trusted-origins";

const ADMIN_ACTION_HEADER = "x-adwrks-admin-action";

function originAllowed(origin: string, allowed: Set<string>): boolean {
  try {
    const u = new URL(origin);
    return allowed.has(u.origin);
  } catch {
    return false;
  }
}

/** Same-origin guard for admin mutations (cookie session + CSRF header). */
export function assertAdminMutationRequest(request: Request): boolean {
  const header = request.headers.get(ADMIN_ACTION_HEADER);
  if (header !== "1") return false;

  const allowed = buildAdminTrustedOrigins();
  const origin = request.headers.get("origin");
  if (origin) return originAllowed(origin, allowed);

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const ref = new URL(referer);
      return originAllowed(ref.origin, allowed);
    } catch {
      return false;
    }
  }
  return false;
}

export const ADMIN_ACTION_HEADER_NAME = ADMIN_ACTION_HEADER;