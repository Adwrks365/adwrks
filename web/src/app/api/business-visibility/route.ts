import { NextResponse } from "next/server";
import { fetchPublicHtml } from "@/lib/site-check/fetch-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { SiteCheckReport } from "@/lib/site-check/types";
import type { BusinessProfile } from "@/lib/business-visibility/types";
import { runBusinessVisibilitySuite } from "@/lib/business-visibility/run-suite";

export const maxDuration = 120;
export const runtime = "nodejs";

type Body = {
  locale?: string;
  siteReport?: SiteCheckReport;
  profile?: BusinessProfile;
  market?: { countryCode: string; countryLabel: string };
  googleQueries?: string[];
};

function analyzableFromReport(report: SiteCheckReport): AnalyzablePage[] {
  return report.pages
    .filter((p) => p.status === "ok")
    .map((page) => {
      const parsed = parsePageHtml("", page.url);
      return {
        url: page.url,
        label: page.label,
        role: page.role,
        parsed,
        headerRobots: "",
        truncated: false,
        readable: true,
        intent: undefined,
        isEntry: page.url === report.inputUrl,
      };
    });
}

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 400 });
  }

  const report = body.siteReport;
  const profile = body.profile ?? report?.businessProfile;
  if (!report?.ok || !profile) {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 400 });
  }

  const locale = body.locale === "en" ? "en" : "he";
  const pageHtml = new Map<string, string>();

  const homeFetch = await fetchPublicHtml(report.homeUrl);
  if (homeFetch.ok && homeFetch.html) pageHtml.set(report.homeUrl, homeFetch.html);

  const analyzable = analyzableFromReport(report);
  const enriched = analyzable.map((page) => {
    if (page.role === "home" && homeFetch.ok && homeFetch.html) {
      return { ...page, parsed: parsePageHtml(homeFetch.html, page.url) };
    }
    return page;
  });

  try {
    const visibility = await runBusinessVisibilitySuite({
      locale,
      profile,
      siteReport: report,
      pages: enriched,
      pageHtml,
      marketOverride: body.market,
      googleQueries: body.googleQueries,
    });

    return NextResponse.json(visibility);
  } catch (error) {
    console.error("[business-visibility]", error);
    return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
  }
}