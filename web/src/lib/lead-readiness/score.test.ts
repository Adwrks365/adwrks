import assert from "node:assert/strict";
import test from "node:test";
import { computeReadinessScore, extractLeadSignals } from "./score";
import type { ParsedPage } from "@/lib/site-check/types";

const basePage: ParsedPage = {
  title: "Test",
  metaDescription: "",
  robots: "",
  h1: ["Hi"],
  navLinks: [],
  links: [],
  hasForm: false,
  formHasAccessibleLabels: false,
  contactEmails: [],
  hasMailtoLink: false,
  hasPurchaseCta: false,
  telHrefs: [],
  hasWhatsapp: false,
  contactPhones: [],
  heroImages: [],
  visibleTextLength: 100,
};

test("service site with contact paths scores higher than empty", () => {
  const empty = extractLeadSignals([basePage], "service", {
    contactPageFound: false,
    brokenContactLinks: 0,
  });
  const rich = extractLeadSignals(
    [{ ...basePage, telHrefs: ["tel:0501234567"], hasForm: true, hasWhatsapp: true }],
    "service",
    { contactPageFound: true, brokenContactLinks: 0 },
  );
  assert.ok(computeReadinessScore(rich, "service") > computeReadinessScore(empty, "service"));
});

test("json-ld contact email counts toward score", () => {
  const withEmail = extractLeadSignals(
    [
      {
        ...basePage,
        contactEmails: ["info@business.co.il"],
        hasMailtoLink: false,
      },
    ],
    "service",
    { contactPageFound: false, brokenContactLinks: 0 },
  );
  const without = extractLeadSignals([basePage], "service", {
    contactPageFound: false,
    brokenContactLinks: 0,
  });
  assert.equal(withEmail.hasEmail, true);
  assert.ok(computeReadinessScore(withEmail, "service") > computeReadinessScore(without, "service"));
});

test("store with purchase path is not penalized for missing form only", () => {
  const store = extractLeadSignals([{ ...basePage, hasPurchaseCta: true }], "store", {
    contactPageFound: false,
    brokenContactLinks: 0,
  });
  assert.ok(computeReadinessScore(store, "store") >= 30);
});