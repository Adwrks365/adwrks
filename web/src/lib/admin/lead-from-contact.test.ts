import assert from "node:assert/strict";
import test from "node:test";
import { agencyLeadFromContactForm } from "./lead-from-contact";

test("agencyLeadFromContactForm maps site-check to visibility_check", () => {
  const lead = agencyLeadFromContactForm({
    formId: "site-check",
    name: "Test",
    phone: "050",
    pagePath: "/בדיקת-אתר/",
  });
  assert.equal(lead.toolId, "visibility_check");
  assert.equal(lead.locale, "he");
});

test("agencyLeadFromContactForm detects EN tools hub ROI", () => {
  const lead = agencyLeadFromContactForm({
    formId: "contact-page",
    name: "A",
    phone: "1",
    pagePath: "/en/tools/roi-calculator/",
  });
  assert.equal(lead.locale, "en");
  assert.equal(lead.toolId, "roi_calculator");
});

test("agencyLeadFromContactForm parses utm marketing source", () => {
  const lead = agencyLeadFromContactForm({
    formId: "homepage-contact",
    name: "A",
    phone: "1",
    pageUrl: "https://adwrks.co.il/?utm_source=google&utm_medium=cpc",
    pagePath: "/",
  });
  assert.equal(lead.marketingSource, "google / cpc");
});