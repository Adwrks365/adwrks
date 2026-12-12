import type { ContactFormId } from "@/lib/email/contact-form-ids";

const LEAD_SUBMIT_DEBOUNCE_MS = 3000;

type InsytixTrackFn = (
  eventType: string,
  extra?: Record<string, unknown>,
  preferBeacon?: boolean,
  forceBeacon?: boolean,
) => Promise<unknown>;

declare global {
  interface Window {
    InsytixTracker?: {
      track: InsytixTrackFn;
    };
  }
}

export type InsytixContactLeadFields = {
  name: string;
  email: string;
  phone: string;
};

let lastLeadSubmitKey = "";
let lastLeadSubmitAt = 0;

function leadSubmitDedupeKey(fields: InsytixContactLeadFields): string {
  const phone = fields.phone.replace(/\D/g, "").slice(-10);
  const email = fields.email.trim().toLowerCase();
  return phone || email || "";
}

/** @internal Test-only reset for dedupe state. */
export function resetInsytixContactLeadDedupeForTests(): void {
  lastLeadSubmitKey = "";
  lastLeadSubmitAt = 0;
}

export function normalizeInsytixContactLeadFields(input: {
  name?: FormDataEntryValue;
  email?: FormDataEntryValue;
  phone?: FormDataEntryValue;
  website?: FormDataEntryValue;
}): InsytixContactLeadFields | null {
  if (typeof input.website === "string" && input.website.trim()) {
    return null;
  }

  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";

  if (!email && !phone) {
    return null;
  }

  return { name, email, phone };
}

/**
 * Report a successful contact form submission to INSYTIX (form_submit → lead).
 * No-op when tf.js is absent, fields are invalid, or honeypot was filled.
 * Tracking errors never propagate to the caller.
 */
export function trackInsytixContactFormLead(
  fields: InsytixContactLeadFields,
  formId: ContactFormId,
): void {
  if (typeof window === "undefined") return;

  const track = window.InsytixTracker?.track;
  if (typeof track !== "function") return;

  const now = Date.now();
  const dedupeKey = leadSubmitDedupeKey(fields);
  if (
    dedupeKey &&
    dedupeKey === lastLeadSubmitKey &&
    now - lastLeadSubmitAt < LEAD_SUBMIT_DEBOUNCE_MS
  ) {
    return;
  }
  lastLeadSubmitKey = dedupeKey;
  lastLeadSubmitAt = now;

  const formFields: Record<string, string> = {};
  if (fields.name) formFields.name = fields.name;
  if (fields.email) formFields.email = fields.email;
  if (fields.phone) formFields.phone = fields.phone;

  try {
    void track(
      "form_submit",
      {
        name: fields.name || undefined,
        email: fields.email || undefined,
        phone: fields.phone || undefined,
        metadata: {
          form_type: "contact",
          form_id: formId,
          form_fields: formFields,
          source: "adwrks_contact_success",
        },
      },
      true,
      true,
    );
  } catch {
    // INSYTIX must not affect form UX or email delivery.
  }
}