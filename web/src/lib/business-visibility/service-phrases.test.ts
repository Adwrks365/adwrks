import assert from "node:assert/strict";
import test from "node:test";
import { cleanBusinessName } from "./clean-business-name";
import { cleanServicePhrases, isOutboundAreaPhrase } from "./service-phrases";

test("SEO title is reduced to the brand", () => {
  assert.equal(cleanBusinessName("הובלות בירושלים – אקספרס הובלות לדירות"), "אקספרס הובלות לדירות");
  assert.equal(cleanBusinessName("Acme Plumbing"), "Acme Plumbing");
  assert.equal(cleanBusinessName("  "), null);
});

test("service phrases drop brand segments, areas and near-duplicates", () => {
  const out = cleanServicePhrases({
    offerings: [
      "הובלות בירושלים – אקספרס הובלות לדירות",
      "שירותי הובלה בירושלים",
      "הובלות מירושלים",
      "הובלת דירה בירושלים",
      "הובלות דירה",
      "הובלות קטנות",
    ],
    businessName: "אקספרס הובלות לדירות",
    domain: "express-hovalot.co.il",
    serviceAreas: ["ירושלים"],
  });
  assert.ok(!out.some((s) => s.includes("אקספרס")));
  assert.ok(!out.some((s) => s.includes("ירושלים")));
  assert.equal(out.filter((s) => /^הובל(ת|ות) דירה$/.test(s)).length, 1, out.join(" | "));
  assert.ok(out.includes("הובלות קטנות"));
});

test("works the same for a non-moving business", () => {
  const out = cleanServicePhrases({
    offerings: ["Emergency plumber in Austin | Acme Plumbing", "Water heater repair Austin", "the best drain cleaning"],
    businessName: "Acme Plumbing",
    domain: "acmeplumbing.com",
    serviceAreas: ["Austin"],
  });
  assert.deepEqual(out, ["Emergency plumber", "Water heater repair", "drain cleaning"]);
});

test("outbound phrases are detected for any area", () => {
  assert.equal(isOutboundAreaPhrase("הובלות מירושלים", ["ירושלים"]), true);
  assert.equal(isOutboundAreaPhrase("הובלות בירושלים", ["ירושלים"]), false);
  assert.equal(isOutboundAreaPhrase("movers from Austin", ["Austin"]), true);
});
