import { NextResponse } from "next/server";
import { isWave2FixtureSlug, wave2FixtureHtml } from "@/lib/public-scan/wave2-fixture-html";
import {
  SITE_CHECK_FIXTURE_ROBOTS,
  siteCheckFixtureHtmlHeaders,
} from "@/lib/site-check/fixture-response";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Params) {
  const { slug } = await context.params;

  if (slug === "http-403") {
    return new NextResponse("Forbidden fixture", { status: 403 });
  }
  if (slug === "http-429") {
    return new NextResponse("Rate limited fixture", { status: 429 });
  }
  if (slug === "redirect-metadata") {
    return NextResponse.redirect("http://169.254.169.254/latest/meta-data/", 302);
  }
  if (slug === "scan-blocked") {
    return new NextResponse("Blocked", {
      status: 403,
      headers: { "X-Robots-Tag": SITE_CHECK_FIXTURE_ROBOTS },
    });
  }

  if (!isWave2FixtureSlug(slug)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const html = wave2FixtureHtml(slug);
  if (!html) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(html, {
    headers: siteCheckFixtureHtmlHeaders(),
  });
}