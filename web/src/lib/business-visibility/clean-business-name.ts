import { businessNameFromPageTitle } from "./business-name-from-title";

const TITLE_SEP = /\s+[-–|·]\s+/;

/** Removes UI emoji / verification marks that sometimes appear in headings (not part of the brand). */
export function stripVisualMarks(raw: string): string {
  return raw
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[✅✓☑✔]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Brand name for display and AI questions — drops SEO title segments like "service in city – Brand". */
export function cleanBusinessName(raw: string | null | undefined): string | null {
  const name = raw ? stripVisualMarks(raw) : "";
  if (!name) return null;
  if (!TITLE_SEP.test(name)) return name;
  const fromTitle = businessNameFromPageTitle(name);
  return fromTitle?.name.trim() || name;
}
