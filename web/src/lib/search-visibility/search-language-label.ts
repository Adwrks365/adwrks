import type { SearchVisibilityLocale } from "./types";

const LABELS: Record<string, { he: string; en: string }> = {
  he: { he: "עברית", en: "Hebrew" },
  en: { he: "אנגלית", en: "English" },
};

export function searchLanguageLabel(code: string, locale: SearchVisibilityLocale): string {
  const key = code.toLowerCase().slice(0, 2);
  const row = LABELS[key];
  if (row) return locale === "en" ? row.en : row.he;
  return code;
}