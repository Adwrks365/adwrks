import { businessNameFromPageTitle } from "./business-name-from-title";

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Service phrase for customer discovery questions — without embedded business name. */
export function offeringForCustomerQuery(
  offerings: readonly string[],
  businessName: string | null,
  locale: "he" | "en",
): string {
  let raw = offerings.find((o) => o.trim().length >= 3)?.trim() ?? "";
  if (!raw) return locale === "en" ? "service" : "שירות";

  if (businessName?.trim()) {
    const aliases = new Set<string>([businessName.trim()]);
    const split = businessNameFromPageTitle(businessName);
    if (split) aliases.add(split.name);
    for (const alias of aliases) {
      raw = raw.replace(new RegExp(escapeRegex(alias), "gi"), "").trim();
    }
  }
  raw = raw.replace(/^[-–|,]\s*/, "").replace(/\s+[-–|,]\s*.*$/, "").trim();

  if (locale === "he") {
    if (/הובל/i.test(raw) && !/דירה/.test(raw)) return "הובלת דירה";
    if (raw.length < 3) return offerings.some((o) => /דירה/.test(o)) ? "הובלת דירה" : "שירות";
  }
  if (locale === "en" && raw.length < 3) return "service";
  return raw.length >= 3 ? raw : locale === "en" ? "service" : "שירות";
}