import index from "@/generated/routable-path-index.json";
import { isLocationRoutablePath } from "@/lib/pages/locations/paths";
import { isSiteCheckRoutablePath } from "@/lib/pages/site-check/paths";
import { isToolsRoutablePath } from "@/lib/tools/paths";

const ROUTABLE_PATHS = new Set(index.paths as string[]);

/** Paths that 301 in next.config — allow through middleware. */
const REDIRECT_ALLOWLIST = new Set([
  "/plans/",
  "/contact/",
  "/en/",
  "/רימרקטינג-מה-זה-ואיך-ולמה/",
  "/en/how-to-choose-digital-marketing-company/",
]);

export function normalizeRequestPathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  try {
    const decoded = decodeURI(pathname);
    if (decoded === "/en") return "/en/";
    if (!decoded.endsWith("/")) return `${decoded}/`;
    return decoded;
  } catch {
    return pathname.endsWith("/") ? pathname : `${pathname}/`;
  }
}

/**
 * next-intl rewrites default-locale URLs to an internal `/he/...` prefix.
 * The routable index stores public paths (`/blog/`, not `/he/blog/`).
 */
export function toPublicPathname(pathname: string): string {
  const normalized = normalizeRequestPathname(pathname);
  if (normalized === "/he/") return "/";
  if (normalized.startsWith("/he/")) {
    const rest = normalized.slice("/he".length);
    return normalizeRequestPathname(rest.startsWith("/") ? rest : `/${rest}`);
  }
  return normalized;
}

export function isRoutablePathname(pathname: string): boolean {
  const normalized = toPublicPathname(pathname);
  if (REDIRECT_ALLOWLIST.has(normalized)) return true;
  if (normalized === "/en/") return true;
  if (isLocationRoutablePath(normalized)) return true;
  if (isSiteCheckRoutablePath(normalized)) return true;
  if (isToolsRoutablePath(normalized)) return true;
  return ROUTABLE_PATHS.has(normalized);
}

export function routablePathCount(): number {
  return ROUTABLE_PATHS.size;
}
