import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import {
  isAdminSessionRefreshPath,
  refreshAdminAuthSession,
} from "@/lib/admin/admin-session-middleware";
import { routing } from "@/i18n/routing";
import { isPreviewOrNonProductionDeployment, isProductionHostname } from "@/lib/indexing";
import { resolveLegacyRedirect } from "@/lib/routing/legacy-redirects";
import { isGonePathname } from "@/lib/routing/gone-paths";
import { normalizePath } from "@/lib/content/paths";
import { SITE_CHECK_HE_PATH } from "@/lib/pages/site-check/paths";
import { isProfessionalAuditPublicReportPath } from "@/lib/routing/middleware-public-paths";
import { isRoutablePathname } from "@/lib/routing/routable-path-index";

const intlMiddleware = createMiddleware(routing);

const JUNK_PATH =
  /\/wp-(admin|login|content|includes|json)|\/xmlrpc\.php|\/\.env|\/\.git|\.php$/i;

function fastNotFound(): NextResponse {
  return new NextResponse("Not Found", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

function fastGone(): NextResponse {
  return new NextResponse("Gone", {
    status: 410,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isAdminSessionRefreshPath(pathname)) {
    const adminSession = await refreshAdminAuthSession(request);
    if (adminSession) {
      adminSession.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      return adminSession;
    }
    const passthrough = NextResponse.next();
    passthrough.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    passthrough.headers.set("Cache-Control", "no-store");
    return passthrough;
  }

  if (JUNK_PATH.test(pathname)) {
    return fastNotFound();
  }

  if (isGonePathname(pathname)) {
    return fastGone();
  }

  if (pathname === "/site-check-sample" || pathname.startsWith("/site-check-sample/")) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  if (isProfessionalAuditPublicReportPath(pathname)) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  }

  if (
    pathname === "/visibility-mock-report" ||
    pathname.startsWith("/visibility-mock-report/") ||
    pathname === "/en/visibility-mock-report" ||
    pathname.startsWith("/en/visibility-mock-report/")
  ) {
    const response = intlMiddleware(request);
    return applyProductionRobots(request, response);
  }

  if (isRoutablePathname(pathname)) {
    if (normalizePath(pathname) === SITE_CHECK_HE_PATH) {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = "/he/site-check-he/";
      const response = NextResponse.rewrite(rewriteUrl);
      return applyProductionRobots(request, response);
    }
    const response = intlMiddleware(request);
    return applyProductionRobots(request, response);
  }

  const legacyTarget = resolveLegacyRedirect(pathname);
  if (legacyTarget) {
    const url = request.nextUrl.clone();
    url.pathname = legacyTarget;
    return NextResponse.redirect(url, 308);
  }

  return fastNotFound();
}

function applyProductionRobots(request: NextRequest, response: NextResponse): NextResponse {
  const host = request.headers.get("host");
  if (!isPreviewOrNonProductionDeployment() && isProductionHostname(host)) {
    return response;
  }

  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: [
    "/((?!api(?!/admin)|_next/static|_next/image|favicon.ico|robots\\.txt|llms\\.txt$|sitemap\\.xml|sitemap-he\\.xml|sitemap-en\\.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
