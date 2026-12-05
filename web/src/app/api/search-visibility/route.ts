import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { logAndStripProviderTraces } from "@/lib/search-visibility/provider-trace-log";
import { visibilityCostEstimate } from "@/lib/search-visibility/cost-estimate";
import { runVisibilityCheck, visibilityProviderMode } from "@/lib/search-visibility/run-visibility-check";
import { consumeVisibilityReport, readVisibilityUsage } from "@/lib/search-visibility/quota";
import type { SearchLocationSelection } from "@/lib/search-visibility/provider-search-location";
import type { SearchVisibilityLocale } from "@/lib/search-visibility/types";
import type { SiteKind } from "@/lib/site-check/site-kind";
import {
  applyVisibilitySettlement,
  beginPaidVisibilityReport,
} from "@/lib/visibility-budget/paid-report-gate";
import { isVisibilityBudgetStoreReady } from "@/lib/visibility-budget/store";
import { assessSearchVisibilitySpend, planSettlement } from "@/lib/visibility-budget/settlement";

export const maxDuration = 300;
export const runtime = "nodejs";

const MAX_QUERIES = 3;

function localeOf(value: unknown): SearchVisibilityLocale {
  return value === "en" ? "en" : "he";
}

function siteKindOf(value: unknown): SiteKind {
  const v = String(value ?? "");
  if (v === "store" || v === "service" || v === "landing") return v;
  return "general";
}

export async function GET() {
  const mode = visibilityProviderMode();
  const usage = await readVisibilityUsage();
  return NextResponse.json({
    mode,
    usage,
    maxQueries: MAX_QUERIES,
    costEstimate: visibilityCostEstimate(),
    budgetEnforced: mode === "live" ? isVisibilityBudgetStoreReady() : null,
  });
}

export async function POST(request: Request) {
  if (visibilityProviderMode() === "off") {
    return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
  }

  let body: {
    locale?: string;
    domain?: string;
    homeUrl?: string;
    serviceUrl?: string | null;
    siteKind?: string;
    queries?: string[];
    country?: string;
    language?: string;
    device?: string;
    partialScan?: boolean;
    demoScenario?: string;
    searchLocation?: SearchLocationSelection;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 400 });
  }

  const queries = Array.isArray(body.queries)
    ? body.queries.map((q) => String(q).trim()).filter(Boolean).slice(0, MAX_QUERIES)
    : [];
  if (queries.length === 0) {
    return NextResponse.json({ ok: false, message: "invalid_queries" }, { status: 400 });
  }

  const domain = String(body.domain ?? "").trim().toLowerCase().replace(/^www\./, "");
  const homeUrl = String(body.homeUrl ?? "").trim();
  if (!domain || !homeUrl) {
    return NextResponse.json({ ok: false, message: "invalid_body" }, { status: 400 });
  }

  const isLive = visibilityProviderMode() === "live";
  let gate: Awaited<ReturnType<typeof beginPaidVisibilityReport>> | null = null;
  let usageBefore = await readVisibilityUsage();

  if (isLive) {
    gate = await beginPaidVisibilityReport({
      route: "search-visibility",
      phraseCount: queries.length,
      includeOpenAi: false,
      includePublicProfileSearch: false,
      includeBacklinks: false,
      includeOrganicSerp: true,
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
    usageBefore = gate.usage;
  } else {
    if (!usageBefore) {
      return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
    }
    if (usageBefore.remaining <= 0) {
      return NextResponse.json(
        { ok: false, message: "daily_limit", limit: usageBefore.limit, remaining: 0 },
        { status: 429 },
      );
    }
  }

  try {
    const report = await runVisibilityCheck({
      locale: localeOf(body.locale),
      domain,
      homeUrl,
      serviceUrl: body.serviceUrl,
      siteKind: siteKindOf(body.siteKind),
      queries,
      country: String(body.country ?? "IL").toUpperCase(),
      language: String(body.language ?? (body.locale === "en" ? "en" : "he")).toLowerCase(),
      device: body.device === "desktop" ? "desktop" : "mobile",
      partialScan: Boolean(body.partialScan),
      demoScenario: body.demoScenario,
      searchLocation: body.searchLocation ?? { granularity: "country" },
    });

    if (!report) {
      if (gate?.ok) {
        const assessment = assessSearchVisibilitySpend(null, true);
        const plan = planSettlement(
          { ...assessment, committedUsd: assessment.committedUsd },
          gate.reservation,
          true,
        );
        await applyVisibilitySettlement({
          reservation: gate.reservation,
          plan,
          route: "search-visibility",
        });
      }
      return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
    }

  const checkId = randomUUID();
    if (gate?.ok) {
      const assessment = assessSearchVisibilitySpend(report.providerCostUsd, false);
      const plan = planSettlement(
        { ...assessment, committedUsd: assessment.committedUsd },
        gate.reservation,
        false,
      );
      await applyVisibilitySettlement({
        reservation: gate.reservation,
        plan,
        route: "search-visibility",
        checkId,
      });
    }

    if (!isLive) {
      await consumeVisibilityReport();
    }

    const usageAfter = await readVisibilityUsage();
    return NextResponse.json({
      ...logAndStripProviderTraces(report, { checkId, scope: "search-visibility" }),
      checkId,
      usage: usageAfter ?? usageBefore,
    });
  } catch {
    if (gate?.ok) {
      const assessment = assessSearchVisibilitySpend(null, true);
      const plan = planSettlement(
        { ...assessment, committedUsd: 0, paidCallsAttempted: true, costKnown: false },
        gate.reservation,
        true,
      );
      await applyVisibilitySettlement({
        reservation: gate.reservation,
        plan,
        route: "search-visibility",
      });
    }
    return NextResponse.json({ ok: false, message: "unavailable" }, { status: 503 });
  }
}