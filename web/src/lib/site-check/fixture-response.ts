/** Headers for internal scan fixture HTML — never index. */
export const SITE_CHECK_FIXTURE_ROBOTS = "noindex, nofollow, noarchive";

export function siteCheckFixtureHtmlHeaders(): HeadersInit {
  return {
    "Content-Type": "text/html; charset=utf-8",
    "X-Robots-Tag": SITE_CHECK_FIXTURE_ROBOTS,
    "Cache-Control": "private, no-store",
  };
}

export function siteCheckFixtureAssetHeaders(contentType: string): HeadersInit {
  return {
    "Content-Type": contentType,
    "X-Robots-Tag": SITE_CHECK_FIXTURE_ROBOTS,
    "Cache-Control": "private, no-store",
  };
}