import { reportSendCalls, reportSendOk } from "./leads-crm-state.mjs";

export async function sendReportEmails() {
  reportSendCalls += 1;
  if (!reportSendOk) return { ok: false, reason: "send_failed" };
  return { ok: true };
}