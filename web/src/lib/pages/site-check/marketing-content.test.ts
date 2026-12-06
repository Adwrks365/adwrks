import assert from "node:assert/strict";
import test from "node:test";
import { getSiteCheckCopy } from "./copy";
import { getSiteCheckMarketing } from "./marketing-content";
import { buildSiteCheckJsonLd } from "./schema";

test("site check marketing FAQ has 16 items per locale", () => {
  assert.equal(getSiteCheckMarketing("he").faq.length, 16);
  assert.equal(getSiteCheckMarketing("en").faq.length, 16);
  assert.equal(getSiteCheckCopy("he").faq.length, 16);
});

test("site check JSON-LD includes FAQ from marketing copy", () => {
  const copy = getSiteCheckCopy("he");
  const graphs = buildSiteCheckJsonLd("he", copy) as { "@type": string; mainEntity?: unknown[] }[];
  const faq = graphs.find((g) => g["@type"] === "FAQPage");
  assert.ok(faq?.mainEntity && faq.mainEntity.length === 16);
});