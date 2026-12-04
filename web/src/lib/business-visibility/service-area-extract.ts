import type { AnalyzablePage } from "@/lib/site-check/findings";
import { serviceAreaFromCorpus } from "./business-name-from-title";
import { extractJsonLdObjects, nodeTypes } from "./json-ld";

function pushArea(area: string, out: string[], structured: { value: boolean }) {
  const t = area.replace(/\s+/g, " ").trim();
  if (t.length < 2 || t.length > 80 || out.includes(t)) return;
  out.push(t);
  structured.value = true;
}

function localityFromAddress(addr: unknown, out: string[], structured: { value: boolean }): void {
  if (!addr || typeof addr !== "object") return;
  const a = addr as Record<string, unknown>;
  if (typeof a.addressLocality === "string") pushArea(a.addressLocality, out, structured);
  if (typeof a.addressRegion === "string" && /ירושלים|תל|חיפה|גוש|מרכז|צפון|דרום/i.test(a.addressRegion)) {
    pushArea(a.addressRegion, out, structured);
  }
}

export function structuredServiceAreasFromHtml(html: string | undefined): { areas: string[]; fromStructured: boolean } {
  const areas: string[] = [];
  const flag = { value: false };
  if (!html) return { areas, fromStructured: false };
  for (const node of extractJsonLdObjects(html)) {
    const types = nodeTypes(node);
    if (!types.some((t) => /Organization|LocalBusiness|Store|Place|ProfessionalService/i.test(t))) continue;
    localityFromAddress(node["address"], areas, flag);
    const area = node["areaServed"];
    if (typeof area === "string") pushArea(area, areas, flag);
    if (Array.isArray(area)) {
      for (const a of area) {
        if (typeof a === "string") pushArea(a, areas, flag);
        if (a && typeof a === "object") {
          const name = (a as { name?: string }).name;
          if (typeof name === "string") pushArea(name, areas, flag);
        }
      }
    }
  }
  return { areas, fromStructured: flag.value };
}

export function extractServiceAreasFromSite(input: {
  pages: readonly AnalyzablePage[];
  pageHtml: Map<string, string>;
  homeHtml?: string;
  corpusLines: string[];
}): { areas: string[]; areaFromStructured: boolean } {
  const areas: string[] = [];
  let areaFromStructured = false;

  for (const html of input.pageHtml.values()) {
    const { areas: fromLd, fromStructured } = structuredServiceAreasFromHtml(html);
    if (fromStructured) areaFromStructured = true;
    for (const a of fromLd) if (!areas.includes(a)) areas.push(a);
  }
  if (input.homeHtml) {
    const { areas: fromHome, fromStructured } = structuredServiceAreasFromHtml(input.homeHtml);
    if (fromStructured) areaFromStructured = true;
    for (const a of fromHome) if (!areas.includes(a)) areas.push(a);
  }

  const contact = input.pages.find(
    (p) => p.readable && (/contact|יצירת|צור[- ]קשר/i.test(p.url) || /contact|יצירת קשר/i.test(p.label)),
  );
  const contactHtml = contact ? input.pageHtml.get(contact.url) ?? input.pageHtml.get(contact.url.replace(/\/$/, "")) : undefined;
  if (contactHtml) {
    const snippet = contactHtml
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .slice(0, 8000);
    for (const city of serviceAreaFromCorpus(snippet)) {
      if (!areas.includes(city)) areas.push(city);
    }
  }

  const corpus = input.corpusLines.filter(Boolean).join("\n");
  if (corpus) {
    for (const city of serviceAreaFromCorpus(corpus)) {
      if (!areas.includes(city)) areas.push(city);
    }
  }

  if (input.homeHtml) {
    const footer = input.homeHtml.slice(-14_000).replace(/<[^>]+>/g, " ");
    for (const city of serviceAreaFromCorpus(footer)) {
      if (!areas.includes(city)) areas.push(city);
    }
  }

  return { areas: areas.slice(0, 6), areaFromStructured };
}