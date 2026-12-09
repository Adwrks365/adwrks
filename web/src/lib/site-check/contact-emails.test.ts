import assert from "node:assert/strict";
import test from "node:test";
import {
  contactEmailSignalsFromHtml,
  extractEmailsFromJsonLd,
  isPlausibleContactEmail,
} from "./contact-emails";

test("json-ld email counts as contact", () => {
  const html = `<script type="application/ld+json">{"@type":"Organization","email":"info@adwrks.co.il"}</script>`;
  assert.deepEqual(extractEmailsFromJsonLd(html), ["info@adwrks.co.il"]);
});

test("webpack script email is ignored", () => {
  const html = `<script>var x="support@hidden-only-in-bundle.example.com"</script>`;
  const { contactEmails } = contactEmailSignalsFromHtml(html, "");
  assert.equal(contactEmails.length, 0);
});

test("visible footer email counts", () => {
  const html = `<footer><p>פנייה: hello@shop.co.il</p></footer>`;
  const { contactEmails } = contactEmailSignalsFromHtml(html, "פנייה: hello@shop.co.il");
  assert.ok(contactEmails.includes("hello@shop.co.il"));
});

test("mailto link counts", () => {
  const html = `<a href="mailto:contact@business.co.il">דואר</a>`;
  const s = contactEmailSignalsFromHtml(html, "דואר");
  assert.ok(s.hasMailtoLink);
  assert.ok(s.contactEmails.includes("contact@business.co.il"));
});

test("example.com rejected", () => {
  assert.equal(isPlausibleContactEmail("user@example.com"), false);
});