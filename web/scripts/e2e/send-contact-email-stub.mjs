import { emailSent, emailShouldFail } from "./leads-crm-state.mjs";

export function isContactFormEmailConfigured() {
  return true;
}

export async function sendContactFormEmail() {
  emailSent += 1;
  if (emailShouldFail) return { ok: false, reason: "provider-error" };
  return { ok: true };
}