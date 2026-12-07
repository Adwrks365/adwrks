import { isNavigationLabel } from "./service-candidates";

/** True when extracted “name” looks like a search phrase, not a business label. */
export function isGenericBusinessName(
  name: string | null | undefined,
  phrases: readonly string[],
): boolean {
  const n = name?.trim() ?? "";
  if (isNavigationLabel(n)) return true;
  if (n.length < 4) return true;
  const lower = n.toLowerCase();
  if (phrases.some((p) => p.trim().toLowerCase() === lower)) return true;
  if (/^(שירות|חברות|מומחה|best|top)\s/i.test(n)) return true;
  if (n.split(/\s+/).length >= 4 && !/בע[\"״]מ|בע\"מ|ltd|הובלות/i.test(n)) {
    return /ב(ירושלים|תל אביב|חיפה|באר שבע)/i.test(n) || /\b(in|near)\s/i.test(n);
  }
  return false;
}