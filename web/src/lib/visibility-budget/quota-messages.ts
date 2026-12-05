export function isVisibilityQuotaExhaustedMessage(message: string | undefined): boolean {
  return (
    message === "daily_limit" ||
    message === "site_daily_limit" ||
    message === "budget_exhausted"
  );
}

export function visibilityQuotaUserMessage(
  message: string | undefined,
  copy: { visibilityLimit: string },
): string | null {
  return isVisibilityQuotaExhaustedMessage(message) ? copy.visibilityLimit : null;
}