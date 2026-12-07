import { stripVisualMarks } from "./clean-business-name";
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

const SERVICE_NOUN =
  /^(?:דירות|משרדים|הובלות|הובלה|מנוף|עיסוי|טיפול|אריזה|אחסון|moving|movers|services?|solutions?)$/i;

/** Multi-word service headlines mistaken for a brand ("דירות ומשרדים", not "אקספרס הובלות"). */
export function looksLikeServiceFragment(name: string | null | undefined): boolean {
  const n = stripVisualMarks(name?.trim() ?? "");
  if (n.length < 4 || n.length > 48) return false;
  if (/בע[\"״]מ|בע\"מ|ltd|365|LLC/i.test(n)) return false;

  const andMatch = n.match(/^(.+?)\s+ו(?:ְ)?\s*(.+)$/u);
  if (andMatch) {
    const a = andMatch[1]!.trim();
    const b = andMatch[2]!.trim();
    if (SERVICE_NOUN.test(a) && SERVICE_NOUN.test(b)) return true;
  }
  if (/^(?:moving|movers|services?|solutions?)\s+(?:and|&)\s+/i.test(n)) return true;

  const words = n.split(/\s+/).filter(Boolean);
  if (words.length > 4) return false;
  if (words.length <= 3 && words.every((w) => SERVICE_NOUN.test(w) || w === "ו" || w === "וְ" || /^and$/i.test(w))) {
    return true;
  }
  return false;
}