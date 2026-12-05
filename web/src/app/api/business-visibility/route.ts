import { NextResponse } from "next/server";
import { fetchPublicHtml } from "@/lib/site-check/fetch-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { SiteCheckReport } from "@/lib/site-check/types";
import type { BusinessProfile } from "@/lib/business-visibility/types";
import { assertDiscoveryPhrasesValid } from "@/lib/business-visibility/discovery-phrase-validation";
import { runBusinessVisibilitySuite } from "@/lib/business-visibility/run-suite";
import { readVisibilityUsage } from "@/lib/search-visibility/quota";
import type { SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";
import { committedUsdFromBusinessVisibilityReport } from "@/lib/visibility-budget/committed-usd";
import { usesPaidVisibilityProviders } from "@/lib/visibility-budget/estimate";
import {
  beginPaidVisibilityReport,
  settlePaidVisibilityReport,
} from "@/lib/visibility-budget/paid-report-gate";

/** DataForSEO with resolve_goto_urls can take up to ~260s per task; requests run in parallel. */
export const maxDuration = 300;
export const runtime = "nodejs";

type Body = {
  locale?: string;
  siteReport?: SiteCheckReport;
  profile?: BusinessProfile;
  market?: { countryCode: string; countryLabel: string };
  googleQueries?: string[];
  searchLocation?: SearchLocationSelection;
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
  const googleQueries = (body.googleQueries ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 3);

  if (googleQueries.length > 0) {
    const phraseCheck = assertDiscoveryPhrasesValid(googleQueries, profile.businessName, profile.domain, locale);
    if (!phraseCheck.ok) {
      return NextResponse.json(
        {
          ok: false,
          message: "invalid_queries",
          reason: "brand_in_discovery",
          detail: phraseCheck.message,
          phraseIndex: phraseCheck.index,
        },
        { status: 400 },
      );
    }
  }

  const paid = usesPaidVisibilityProviders();
  let visibilityUsage = paid ? null : await readVisibilityUsage();
  let gate: Awaited<ReturnType<typeof beginPaidVisibilityReport>> | null = null;

  if (paid) {
    gate = await beginPaidVisibilityReport({
      route: "business-visibility",
      phraseCount: googleQueries.length || 3,
    });
    if (!gate.ok) {
      return NextResponse.json(
        {
          ok: false,
          message: gate.message,
          limit: gate.limit,
          remaining: gate.remaining,
          reason: gate.reason,
        },
        { status: gate.status },
      );
    }
    visibilityUsage = gate.usage;
  }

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
      searchLocation: body.searchLocation,
      visibilityUsage,
    });

    if (gate?.ok) {
      const committed = committedUsdFromBusinessVisibilityReport(visibility, gate.reservation.reservedUsd);
      await settlePaidVisibilityReport({
        reservation: gate.reservation,
        committedUsd: committed,
        route: "business-visibility",
        checkId: visibility.checkId,
        success: true,
      });
    }

    return NextResponse.json(visibility);
  } catch (error) {
    if (gate?.ok) {
      await settlePaidVisibilityReport({
        reservation: gate.reservation,
        committedUsd: 0,
        route: "business-visibility",
        success: false,
      });
    }
    console.error("[business-visibility]", error);
    return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
  }
}