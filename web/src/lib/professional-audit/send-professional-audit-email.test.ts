import assert from "node:assert/strict";
import test from "node:test";
import {
  buildProfessionalAuditEmail,
  isProfessionalAuditEmailAddress,
  professionalAuditEmailSiteOrigin,
} from "./send-professional-audit-email";

test("default Hebrew audit email includes logo button and no PDF attachment note", () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://adwrks.co.il";
  const built = buildProfessionalAuditEmail({
    businessName: "דוגמה בע״מ",
    websiteUrl: "https://example.co.il",
    shareUrl: "https://adwrks.co.il/report/audit/sample-token/",
    checkedAt: "2026-12-11T10:00:00.000Z",
    reportLanguage: "he",
  });
  assert.equal(built.subject, "דוח בדיקת האתר שלכם | ADWRKS 365");
  assert.match(built.text, /אינו מצורף כקובץ PDF/);
  assert.match(built.html, /logo-black-trans\.png/);
  assert.match(built.html, /צפייה בדוח המאובטח/);
  assert.match(built.html, /תאריך הבדיקה/);
  assert.doesNotMatch(built.html, /API/);
});

test("English report language uses English defaults", () => {
  const built = buildProfessionalAuditEmail({
    businessName: "Acme Ltd",
    websiteUrl: "https://acme.test",
    shareUrl: "https://adwrks.co.il/report/audit/en-token/",
    checkedAt: "2026-12-11T10:00:00.000Z",
    reportLanguage: "en",
  });
  assert.equal(built.subject, "Your website audit report | ADWRKS 365");
  assert.match(built.text, /not attached as a PDF/i);
  assert.match(built.html, /View secure report/);
});

test("email address validation", () => {
  assert.equal(isProfessionalAuditEmailAddress("a@b.co"), true);
  assert.equal(isProfessionalAuditEmailAddress("bad"), false);
});

test("site origin helper", () => {
  process.env.NEXT_PUBLIC_SITE_URL = "https://adwrks.co.il";
  assert.equal(professionalAuditEmailSiteOrigin(), "https://adwrks.co.il");
});