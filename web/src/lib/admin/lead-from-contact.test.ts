import assert from "node:assert/strict";
import test from "node:test";
import { agencyLeadFromContactForm } from "./lead-from-contact";

test("agencyLeadFromContactForm maps site-check to visibility", () => {
  const lead = agencyLeadFromContactForm({
    formId: "site-check",
    name: "Test",
    phone: "050",
    pagePath: "/בדיקת-אתר/",
  });
  assert.equal(lead.toolId, "visibility");
  assert.equal(lead.locale, "he");
});

test("agencyLeadFromContactForm detects EN locale", () => {
  const lead = agencyLeadFromContactForm({
    formId: "contact",
    name: "A",
    phone: "1",
    pagePath: "/en/tools/roi-calculator/",
  });
  assert.equal(lead.locale, "en");
  assert.equal(lead.toolId, "roi_calculator");
});