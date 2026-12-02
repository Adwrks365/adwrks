import { businessNameFromPageTitle } from "./business-name-from-title";

const TITLE_SEP = /\s+[-–|·]\s+/;

/** Brand name for display and AI questions — drops SEO title segments like "service in city – Brand". */
export function cleanBusinessName(raw: string | null | undefined): string | null {
  const name = raw?.replace(/\s+/g, " ").trim();
  if (!name) return null;
  if (!TITLE_SEP.test(name)) return name;
  const fromTitle = businessNameFromPageTitle(name);
  return fromTitle?.name.trim() || name;
}
