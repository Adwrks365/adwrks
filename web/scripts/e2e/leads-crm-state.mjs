/** Shared mutable state for CRM E2E stubs (never use in production). */
export const upsertRows = [];
export const afterQueue = [];
export let emailSent = 0;
export let emailShouldFail = false;
export let reportSendOk = true;
export let reportSendCalls = 0;
export const cookieJar = new Map();

export function resetLeadE2eState() {
  upsertRows.length = 0;
  afterQueue.length = 0;
  emailSent = 0;
  emailShouldFail = false;
  reportSendOk = true;
  reportSendCalls = 0;
  cookieJar.clear();
}

export async function flushAfterQueue() {
  const pending = afterQueue.splice(0);
  await Promise.all(pending.map((p) => Promise.resolve(p)));
}