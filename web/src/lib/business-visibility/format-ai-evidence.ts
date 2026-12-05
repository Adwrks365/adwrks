import { businessNamesInMarkdownSource } from "@/lib/display/strip-markdown";
import { cleanAiText } from "@/lib/display/strip-markdown";
import { mentionEvidenceSnippet } from "./mention-aliases";

const URL_PLACEHOLDER = " ";

/** Clean excerpt for customer-facing «מתוך תשובת ה־AI» — no raw Markdown or long URLs. */
export function formatMentionEvidenceForDisplay(
  fullText: string,
  rawSnippet: string | null | undefined,
  aliases: readonly string[],
  maxLen = 200,
): string | null {
  const base = rawSnippet?.trim() || (aliases.length ? mentionEvidenceSnippet(fullText, aliases, 400) : null);
  if (!base) return null;
  const masked = base.replace(/https?:\/\/\S+/gi, URL_PLACEHOLDER);
  let clean = cleanAiText(masked).replace(/\s+/g, " ").trim();
  if (!clean) return null;
  if (clean.length > maxLen) {
    const slice = clean.slice(0, maxLen);
    const lastSpace = slice.lastIndexOf(" ");
    clean = `${(lastSpace > 40 ? slice.slice(0, lastSpace) : slice).trim()}…`;
  }
  return clean;
}

export function otherBusinessNamesInAnswer(
  text: string,
  businessName: string | null,
  domain: string,
): string[] {
  const subject = businessName?.trim();
  const names = new Set(businessNamesInMarkdownSource(text));
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const list = line.match(/^\s*\d+[\.)]\s*([^\n—-]{2,72})/);
    if (list) names.add(cleanAiText(list[1]!));
  }
  const tail = text.split(/[:：]/).pop() ?? text;
  for (const part of tail.split(/\s+ו\s+|,\s*/)) {
    const t = cleanAiText(part.replace(/\.$/, ""));
    if (t.length >= 4) names.add(t);
  }
  const domainBare = domain.replace(/^www\./i, "").toLowerCase();
  return [...names].filter((n) => {
    const t = n.trim();
    if (!t) return false;
    if (subject && t.toLowerCase() === subject.toLowerCase()) return false;
    if (domainBare && t.toLowerCase().includes(domainBare)) return false;
    return true;
  });
}