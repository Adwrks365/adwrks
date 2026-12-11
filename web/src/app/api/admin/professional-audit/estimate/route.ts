import { NextResponse } from "next/server";
import { getAgencySession } from "@/lib/admin/auth";
import { buildProfessionalAuditEstimate } from "@/lib/professional-audit/cost-estimate";
import { buildProfessionalAuditOpsStatus } from "@/lib/professional-audit/professional-audit-ops-status";
import { refreshProfessionalBudgetSnapshot } from "@/lib/professional-audit/professional-budget";
import type { ProfessionalAuditModuleId } from "@/lib/professional-audit/types";

export async function POST(request: Request) {
  const session = await getAgencySession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await request.json()) as {
    moduleIds?: string[];
    googleVisibility?: { approvedKeywords?: string[]; depth?: number; devices?: string[] };
    market?: { countryCode?: string; language?: string };
    locationLabel?: string;
  };
  const moduleIds = (body.moduleIds ?? []).filter(Boolean) as ProfessionalAuditModuleId[];
  if (moduleIds.length === 0) return NextResponse.json({ ok: false, code: "no_modules" }, { status: 400 });

  const estimateInput = {
    googleVisibility: body.googleVisibility
      ? {
          ...body.googleVisibility,
          devices: body.googleVisibility.devices?.filter(
            (d): d is "mobile" | "desktop" => d === "mobile" || d === "desktop",
          ),
        }
      : undefined,
    market: {
      countryCode: body.market?.countryCode?.trim().slice(0, 2).toUpperCase() || "IL",
      language: body.market?.language === "en" ? "en" : "he",
    },
    locationLabel: body.locationLabel,
  } as const;

  const estimate = buildProfessionalAuditEstimate(moduleIds, estimateInput);
  const budgetSnapshot = await refreshProfessionalBudgetSnapshot();
  const ops = await buildProfessionalAuditOpsStatus({
    estimatedMaxUsd: estimate.totalUsdMax,
    includeProviderBalanceCheck: true,
  });

  return NextResponse.json({
    ok: true,
    estimate: {
      ...estimate,
      dailyBudgetUsdRemaining: budgetSnapshot.dailyRemainingUsd,
      monthlyBudgetUsdRemaining: budgetSnapshot.monthlyRemainingUsd,
    },
    ops,
    role: session.role,
  });
}