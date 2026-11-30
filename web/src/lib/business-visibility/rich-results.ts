import type { AnalyzablePage } from "@/lib/site-check/findings";
import type { RichResultsFinding } from "./types";
import type { BusinessVisibilityLocale } from "./types";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";

export function analyzeRichResults(input: {
  locale: BusinessVisibilityLocale;
  pages: readonly AnalyzablePage[];
  pageHtml: Map<string, string>;
  businessModel: import("./types").BusinessModel;
}): RichResultsFinding[] {
  const findings: RichResultsFinding[] = [];
  const watched =
    input.businessModel === "local"
      ? ["LocalBusiness", "Organization"]
      : input.businessModel === "store"
        ? ["Product", "Offer", "Organization"]
        : ["Organization", "SoftwareApplication", "Product"];

  for (const page of input.pages.filter((p) => p.readable).slice(0, 8)) {
    const html = input.pageHtml.get(page.url);
    if (!html) continue;
    const nodes = extractJsonLdObjects(html);
    for (const node of nodes) {
      const types = nodeTypes(node);
      const hit = types.find((t) => watched.some((w) => t.includes(w)));
      if (!hit) continue;
      let status: RichResultsFinding["status"] = "ok";
      let detail =
        input.locale === "en"
          ? "Structured data found on this page."
          : "נמצא סימון מובנה בעמוד.";
      if (hit.includes("Product")) {
        const hasOffer = Boolean(node["offers"]);
        const hasPrice = JSON.stringify(node).includes("price");
        if (!hasOffer && !hasPrice) {
          status = "opportunity";
          detail =
            input.locale === "en"
              ? "Product markup found, but no price was detected in structured data."
              : "נמצא סימון מוצר, אך לא אותר מחיר בנתונים המובנים.";
        }
      }
      if (hit.includes("LocalBusiness") && !node["address"]) {
        status = "opportunity";
        detail =
          input.locale === "en"
            ? "Local business markup without address details."
            : "סימון עסק מקומי ללא פרטי כתובת.";
      }
      findings.push({ schemaType: hit, pageUrl: page.url, status, detail });
    }
  }

  return findings.slice(0, 4);
}