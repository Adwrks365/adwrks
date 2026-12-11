import type { ProfessionalModuleResult } from "./types";
import { buildExecutiveSummaryBlocks } from "./executive-summary";

export type ClientSafeReport = {
  businessName: string;
  websiteUrl: string;
  checkedAt: string;
  finishedAt?: string;
  presentedAt: string;
  reportLanguage: "he" | "en";
  modules: ProfessionalModuleResult[];
  executiveBlocks: ReturnType<typeof buildExecutiveSummaryBlocks>;
};

export function buildClientSafeReport(input: {
  businessName?: string;
  websiteUrl: string;
  createdAt: string;
  finishedAt?: string;
  reportLanguage?: "he" | "en";
  modules: ProfessionalModuleResult[];
}): ClientSafeReport {
  const modules = input.modules.map((m) => ({
    ...m,
    limitations: m.limitations ?? [],
    payload: stripInternalPayload(m.payload),
  }));
  return {
    businessName: input.businessName?.trim() || "העסק שנבדק",
    websiteUrl: input.websiteUrl,
    checkedAt: input.createdAt,
    finishedAt: input.finishedAt,
    presentedAt: new Date().toISOString(),
    reportLanguage: input.reportLanguage === "en" ? "en" : "he",
    modules,
    executiveBlocks: buildExecutiveSummaryBlocks(modules, { clientFacing: true }),
  };
}

function stripInternalPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const out = { ...payload };
  for (const key of ["usageAfter", "reason", "code", "blocked"]) {
    delete out[key];
  }
  return out;
}