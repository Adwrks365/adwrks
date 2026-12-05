/**
 * Server-only structured logs for DataForSEO calls (Vercel function logs).
 * Never return these fields to the client.
 */
export type DataForSeoServerLogScope = "public-profile-search" | "backlinks-summary" | "organic-live";

export function logDataForSeoServerEvent(
  scope: DataForSeoServerLogScope,
  input: {
    checkId?: string;
    endpoint: string;
    durationMs: number;
    httpStatus: number | null;
    apiStatusCode?: number | null;
    apiStatusMessage?: string | null;
    taskId?: string | null;
    taskStatusCode?: number | null;
    taskStatusMessage?: string | null;
    failureReason?: string | null;
    extra?: Record<string, string | number | boolean | null>;
  },
): void {
  const checkId = input.checkId?.trim();
  if (!checkId) return;
  const payload = {
    endpoint: input.endpoint,
    durationMs: input.durationMs,
    http: input.httpStatus,
    apiStatusCode: input.apiStatusCode ?? null,
    apiStatusMessage: input.apiStatusMessage ?? null,
    taskId: input.taskId ?? null,
    taskStatusCode: input.taskStatusCode ?? null,
    taskStatusMessage: input.taskStatusMessage ?? null,
    failureReason: input.failureReason ?? null,
    ...input.extra,
  };
  console.info(`[business-visibility:${checkId}] ${scope} ${JSON.stringify(payload)}`);
}