/** Fire-and-forget admin signal on provider/quota failures — never logs secrets. */
export function notifyVisibilityAdmin(event: {
  scope: string;
  reason: string;
  httpStatus?: number;
  checkId?: string;
}): void {
  const payload = {
    type: "visibility_provider_alert",
    at: new Date().toISOString(),
    ...event,
  };
  console.warn("[visibility-admin-alert]", JSON.stringify(payload));
  const url = process.env.VISIBILITY_ALERT_WEBHOOK?.trim();
  if (!url) return;
  void fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8_000),
  }).catch(() => {
    /* webhook optional */
  });
}