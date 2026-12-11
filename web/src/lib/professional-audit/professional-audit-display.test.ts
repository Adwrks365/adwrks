import assert from "node:assert/strict";
import test from "node:test";
import { formatUserFacingValue, labelLeadChannel } from "./display-labels";
import {
  assertNoObjectObjectDisplay,
  formatLeadFindingRow,
  leadFindingsFromPayload,
  safePayloadText,
} from "./format-display";
import type { LeadFinding } from "@/lib/lead-readiness/types";

test("renders lead unverified findings instead of object Object", () => {
  const finding: LeadFinding = {
    id: "form-submit",
    tone: "info",
    titleHe: "שליחת טופס",
    titleEn: "Form submit",
    detailHe: "לא נשלח טופס בפועל בסריקה.",
    detailEn: "No form was submitted during scan.",
  };
  const rows = leadFindingsFromPayload([finding]);
  const text = rows.map((r) => formatLeadFindingRow(r).detail).join(" ");
  assertNoObjectObjectDisplay([text]);
  assert.match(text, /לא נשלח/);
});

test("maps channels to Hebrew", () => {
  assert.equal(labelLeadChannel("tel"), "טלפון");
  assert.equal(labelLeadChannel("whatsapp"), "וואטסאפ");
});

test("formats nested objects via titleHe/detailHe", () => {
  const out = safePayloadText({
    titleHe: "בדיקה",
    detailHe: "לא ניתן לאמת",
  });
  assert.equal(out, "בדיקה — לא ניתן לאמת");
  assert.equal(out.includes("[object Object]"), false);
});

test("does not expose raw snake_case statuses when known", () => {
  assert.equal(formatUserFacingValue("completed"), "הבדיקה הושלמה");
  assert.equal(formatUserFacingValue("technical_seo"), "SEO טכני");
});