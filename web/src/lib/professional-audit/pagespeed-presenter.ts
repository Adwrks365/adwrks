export type PageSpeedRun = {
  strategy?: string;
  scores?: {
    performance?: number | null;
    accessibility?: number | null;
    bestPractices?: number | null;
    seo?: number | null;
  };
  error?: string;
};

export function pageSpeedRunsFromPayload(payload: Record<string, unknown>): PageSpeedRun[] {
  return (payload.runs as PageSpeedRun[] | undefined) ?? [];
}

export function pageSpeedKpiForClient(runs: PageSpeedRun[]): {
  headline: string;
  sublineHe: string;
  partial: boolean;
} {
  const mobile = runs.find((r) => r.strategy === "mobile");
  const desktop = runs.find((r) => r.strategy === "desktop");
  const dPerf = desktop?.scores?.performance;
  const mPerf = mobile?.scores?.performance;
  const parts: string[] = [];
  if (dPerf != null) parts.push(`מחשב: ביצועים ${dPerf}`);
  else if (desktop?.error) parts.push("מחשב: ביצועים לא זמין");
  if (mPerf != null) parts.push(`נייד: ביצועים ${mPerf}`);
  else if (mobile) parts.push("נייד: ביצועים לא זמין");
  const partial =
    runs.length > 0 &&
    (dPerf == null || mPerf == null) &&
    (dPerf != null || mPerf != null || runs.some((r) => r.scores));
  const headline =
    dPerf != null ? String(dPerf) : mPerf != null ? String(mPerf) : partial ? "חלקי" : "—";
  let sublineHe = parts.join(" · ") || "לא זמין";
  if (partial) sublineHe += " · התקבלו נתוני ביצועים חלקיים";
  return { headline, sublineHe, partial };
}