import type { LeadFinding } from "@/lib/lead-readiness/types";
import { formatUserFacingValue } from "./display-labels";

export function isLeadFinding(v: unknown): v is LeadFinding {
  return (
    typeof v === "object" &&
    v != null &&
    "titleHe" in v &&
    typeof (v as LeadFinding).titleHe === "string"
  );
}

export function leadFindingsFromPayload(raw: unknown): LeadFinding[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isLeadFinding);
}

export function formatLeadFindingRow(f: LeadFinding): {
  title: string;
  detail: string;
  tone: LeadFinding["tone"];
} {
  return {
    title: f.titleHe?.trim() || "ממצא",
    detail: f.detailHe?.trim() || "",
    tone: f.tone,
  };
}

/** Regression guard: never coerce objects to "[object Object]" in results UI. */
export function assertNoObjectObjectDisplay(parts: string[]): void {
  for (const p of parts) {
    if (p.includes("[object Object]")) {
      throw new Error("display_regression_object_object");
    }
  }
}

export function safeListJoin(values: unknown[], format: (v: unknown) => string): string {
  const lines = values.map(format).filter(Boolean);
  assertNoObjectObjectDisplay(lines);
  return lines.join(" · ");
}

export function safePayloadText(value: unknown): string {
  const text = formatUserFacingValue(value);
  assertNoObjectObjectDisplay([text]);
  return text;
}