import { dataforSeoResolvePoisonedResults } from "./dataforseo-request-options";

export type VisibilityCostEstimate = {
  organicDepth: number;
  maxQueries: number;
  estimatedUsdMin: number;
  estimatedUsdMax: number;
  /** Extra API charge when async AI overview load is enabled (~$0.002 per query typical). */
  asyncAiLoadExtraUsdPerQuery: number;
  /** When `DATAFORSEO_RESOLVE_POISONED_RESULTS` is on: +~$0.002 per query (Live normal — doubles task base). */
  poisonedResultsExtraUsdPerQuery: number;
  resolvePoisonedResultsEnabled: boolean;
  includesAiSourceCheck: boolean;
  provider: string;
  summaryHe: string;
  summaryEn: string;
};

/** DataForSEO Live normal base ~$0.002/query; poisoned flag adds one extra SERP page charge per task. */
const POISONED_EXTRA_PER_QUERY_USD = 0.002;

export function visibilityCostEstimate(): VisibilityCostEstimate {
  const resolvePoisoned = dataforSeoResolvePoisonedResults();
  const poisonedExtra = resolvePoisoned ? POISONED_EXTRA_PER_QUERY_USD : 0;
  const perQueryMid = 0.012 + 0.002 + poisonedExtra;
  return {
    organicDepth: 20,
    maxQueries: 3,
    estimatedUsdMin: Number((0.03 + poisonedExtra * 3).toFixed(3)),
    estimatedUsdMax: Number((perQueryMid * 3).toFixed(3)),
    asyncAiLoadExtraUsdPerQuery: 0.002,
    poisonedResultsExtraUsdPerQuery: POISONED_EXTRA_PER_QUERY_USD,
    resolvePoisonedResultsEnabled: resolvePoisoned,
    includesAiSourceCheck: true,
    provider: "DataForSEO",
    summaryHe: resolvePoisoned
      ? "אומדן לדוח חי (3 ביטויים): כ־$0.036–$0.046 · עומק אורגני: 20 · resolve_poisoned_results פעיל (+~$0.002 לביטוי, תוספת קבועה לפי DataForSEO) · מקורות סקירת AI (כולל async ~$0.002 לביטוי)"
      : "אומדן לדוח חי (3 ביטויים): כ־$0.03–$0.10 · עומק אורגני: 20 תוצאות · מקורות סקירת AI נבדקים כשהסקירה מוצגת (כולל טעינת AI אסינכרונית בתוספת ~$0.002 לביטוי) · ניתן להפעיל resolve_poisoned_results ב־DATAFORSEO_RESOLVE_POISONED_RESULTS (תוספת ~$0.002 לביטוי)",
    summaryEn: resolvePoisoned
      ? "Live report estimate (3 phrases): ~$0.036–$0.046 · organic depth 20 · resolve_poisoned_results on (+~$0.002/phrase fixed surcharge per DataForSEO) · AI overview sources (async load ~$0.002/phrase extra)"
      : "Live report estimate (3 phrases): ~$0.03–$0.10 · organic depth: 20 results · AI overview sources when shown (async AI load ~$0.002 extra per phrase) · set DATAFORSEO_RESOLVE_POISONED_RESULTS for poisoned-SERP correction (+~$0.002/phrase)",
  };
}