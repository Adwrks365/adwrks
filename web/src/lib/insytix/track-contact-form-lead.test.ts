import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeInsytixContactLeadFields,
  resetInsytixContactLeadDedupeForTests,
  trackInsytixContactFormLead,
} from "./track-contact-form-lead";

test("normalizeInsytixContactLeadFields rejects honeypot website", () => {
  assert.equal(
    normalizeInsytixContactLeadFields({
      name: "A",
      phone: "050",
      email: "a@b.com",
      website: "http://spam.test",
    }),
    null,
  );
});

test("normalizeInsytixContactLeadFields requires email or phone", () => {
  assert.equal(normalizeInsytixContactLeadFields({ name: "A" }), null);
  assert.deepEqual(
    normalizeInsytixContactLeadFields({ name: "A", phone: "0501234567", email: "" }),
    { name: "A", email: "", phone: "0501234567" },
  );
});

test("trackInsytixContactFormLead sends form_submit once per debounce window", () => {
  resetInsytixContactLeadDedupeForTests();
  const calls: unknown[] = [];
  (globalThis as { window?: Window }).window = {
    InsytixTracker: {
      track: (...args: unknown[]) => {
        calls.push(args);
        return Promise.resolve(null);
      },
    },
  } as Window;

  const fields = { name: "Test", email: "t@example.com", phone: "0528799090" };
  trackInsytixContactFormLead(fields, "contact-page");
  trackInsytixContactFormLead(fields, "contact-page");

  assert.equal(calls.length, 1);
  const first = calls[0] as [
    string,
    Record<string, unknown>,
    boolean,
    boolean,
  ];
  assert.equal(first[0], "form_submit");
  assert.equal(first[1].email, "t@example.com");
  assert.equal(first[1].phone, "0528799090");
  const metadata = first[1].metadata as Record<string, unknown>;
  assert.equal(metadata.form_id, "contact-page");
  assert.equal(metadata.form_type, "contact");
  assert.deepEqual(metadata.form_fields, {
    name: "Test",
    email: "t@example.com",
    phone: "0528799090",
  });
  assert.equal("message" in (metadata.form_fields as Record<string, string>), false);
  assert.equal(first[2], true);
  assert.equal(first[3], true);

  delete (globalThis as { window?: Window }).window;
});

test("trackInsytixContactFormLead no-ops without InsytixTracker", () => {
  resetInsytixContactLeadDedupeForTests();
  (globalThis as { window?: Window }).window = {} as Window;
  assert.doesNotThrow(() =>
    trackInsytixContactFormLead(
      { name: "A", email: "a@b.com", phone: "050" },
      "homepage-contact",
    ),
  );
  delete (globalThis as { window?: Window }).window;
});