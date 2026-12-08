import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { fetchPublicHtml } from "@/lib/site-check/fetch-page";
import type { AnalyzablePage } from "@/lib/site-check/findings";
import { parsePageHtml } from "@/lib/site-check/parse-page";
import type { SiteCheckReport } from "@/lib/site-check/types";
import type { BusinessProfile, BusinessVisibilityLocale } from "@/lib/business-visibility/types";
import { assertDiscoveryPhrasesValid } from "@/lib/business-visibility/discovery-phrase-validation";
import { runBusinessVisibilitySuite } from "@/lib/business-visibility/run-suite";
import { businessAiProviderMode } from "@/lib/business-visibility/ai-provider-mode";
import { visibilityProviderMode } from "@/lib/search-visibility/provider-mode";
import { consumeVisibilityReport, readVisibilityUsage } from "@/lib/search-visibility/quota";
import { preflightPaidSearchProvider } from "@/lib/search-visibility/provider-preflight";
import { runWithVisibilityFullCheckBudget } from "@/lib/search-visibility/visibility-full-check";
import {
  visibilityBudgetEnforced,
  visibilityOpenAiMaxQueriesPerCheck,
  visibilityPaidBudgetCapsConfigured,
} from "@/lib/search-visibility/visibility-budget-config";
import { notifyVisibilityAdmin } from "@/lib/search-visibility/visibility-admin-alert";
import type { SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";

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

function usesPaidProviders(): boolean {
  return businessAiProviderMode() === "live" || visibilityProviderMode() === "live";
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

  let visibilityUsage = await readVisibilityUsage(request);
  if (usesPaidProviders()) {
    if (visibilityBudgetEnforced() && !visibilityPaidBudgetCapsConfigured()) {
      notifyVisibilityAdmin({ scope: "business-visibility-api", reason: "invalid_budget_config" });
      return NextResponse.json(
        {
          ok: false,
          message: "unavailable",
          reason: "invalid_budget_config",
          detail:
            body.locale === "en"
              ? "The visibility budget is misconfigured in this environment."
              : "תצורת תקציב הנראות בסביבה זו אינה תקינה.",
        },
        { status: 503 },
      );
    }
    const preflight = await preflightPaidSearchProvider();
    if (!preflight.ok) {
      notifyVisibilityAdmin({ scope: "business-visibility-api", reason: preflight.reason });
      const locale = body.locale === "en" ? "en" : "he";
      return NextResponse.json(
        {
          ok: false,
          message: "provider_unavailable",
          reason: preflight.reason,
          detail: locale === "en" ? preflight.userMessageEn : preflight.userMessageHe,
        },
        { status: 503 },
      );
    }
    if (visibilityUsage && visibilityUsage.remaining <= 0) {
      return NextResponse.json(
        {
          ok: false,
          message: "daily_limit",
          limit: visibilityUsage.limit,
          remaining: visibilityUsage.remaining,
        },
        { status: 429 },
      );
    }
    const afterConsume = await consumeVisibilityReport(request);
    if (!afterConsume) {
      return NextResponse.json(
        { ok: false, message: "unavailable", reason: "quota_cookie_unavailable" },
        { status: 503 },
      );
    }
    visibilityUsage = afterConsume;
  }

  const locale: BusinessVisibilityLocale = body.locale === "en" ? "en" : "he";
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

  const suiteInput = {
    locale,
    profile,
    siteReport: report,
    pages: enriched,
    pageHtml,
    marketOverride: body.market,
    googleQueries: body.googleQueries,
    searchLocation: body.searchLocation,
    visibilityUsage,
  };

  try {
    if (usesPaidProviders()) {
      const budgetRunId = randomUUID();
      const aiQueryCount = businessAiProviderMode() === "live" ? visibilityOpenAiMaxQueriesPerCheck() : 0;
      const wrapped = await runWithVisibilityFullCheckBudget(
        budgetRunId,
        { googlePhraseCount: googleQueries.length || 3, aiQueryCount },
        () => runBusinessVisibilitySuite({ ...suiteInput, checkId: budgetRunId }),
      );
      if (!wrapped.ok) {
        notifyVisibilityAdmin({ scope: "business-visibility-api", reason: wrapped.reason });
        return NextResponse.json(
          {
            ok: false,
            message: wrapped.reason === "budget_cap" ? "daily_limit" : "unavailable",
            reason: wrapped.reason,
          },
          { status: wrapped.reason === "budget_cap" ? 429 : 503 },
        );
      }
      return NextResponse.json(wrapped.value);
    }

    const visibility = await runBusinessVisibilitySuite(suiteInput);
    return NextResponse.json(visibility);
  } catch (error) {
    console.error("[business-visibility]", error);
    return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
  }
}