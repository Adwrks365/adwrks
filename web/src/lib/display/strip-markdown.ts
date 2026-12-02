/** Remove common Markdown noise from AI summaries shown to site owners. */
export function stripMarkdownForDisplay(text: string): string {
  return text
    .replace(/^[«»]+|[«»]+$/g, "")
    .replace(/[«»]/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\*(?=\s|$)/g, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const URL_IN_TEXT = /https?:\/\/[^\s)\]>"'»«]+/gi;

/** Strip raw URLs from visible prose (links belong in citation buttons). */
export function stripUrlsFromDisplay(text: string): string {
  return text
    .replace(URL_IN_TEXT, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function isTruncatedListTail(sentence: string): boolean {
  const s = sentence.trim();
  if (!s) return true;
  if (/:\s*\d+\.?\s*$/.test(s)) return true;
  if (/כוללים בדרך כלל:\s*\d+\.?\s*$/i.test(s)) return true;
  if (/usually include:\s*\d+\.?\s*$/i.test(s)) return true;
  if (/(?:include|כולל)\s*:\s*$/i.test(s)) return true;
  return false;
}

function splitSentences(text: string): string[] {
  const normalized = text.replace(/\n+/g, " ").trim();
  if (!normalized) return [];
  const parts = normalized.split(/(?<=[.!?״])\s+/).filter((p) => p.trim().length > 0);
  if (parts.length > 0) return parts;
  return [normalized];
}

/** One–two complete sentences for AI teasers; drops list tails and URL noise. */
export function aiAnswerTeaser(text: string, maxSentences = 2): string {
  const clean = stripUrlsFromDisplay(stripMarkdownForDisplay(text));
  if (!clean) return "";
  const sentences = splitSentences(clean);
  const complete = sentences.filter(
    (s) => !isTruncatedListTail(s) && s.replace(/[^\p{L}\p{N}]/gu, "").length >= 6,
  );
  if (complete.length === 0) return "";
  return complete.slice(0, maxSentences).join(" ");
}

export function firstPlainSentences(text: string, maxSentences = 2): string {
  return aiAnswerTeaser(text, maxSentences);
}

const COMPLETE_LIST_ITEM = /^\d+[.)]\s+\S+/;

function isIncompleteListLine(line: string): boolean {
  const s = line.trim();
  if (!s) return true;
  if (COMPLETE_LIST_ITEM.test(s)) return false;
  if (/^\d+[.)]\s*\.?\s*$/.test(s)) return true;
  return isTruncatedListTail(s);
}

/** Full answer in «פירוט התשובה» — drop trailing list stubs; keep complete list items. */
export function aiAnswerBodyForDisplay(text: string): string {
  const clean = stripUrlsFromDisplay(stripMarkdownForDisplay(text));
  if (!clean) return "";

  const lines = clean.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (lines.length > 1) {
    const kept: string[] = [];
    for (const line of lines) {
      if (COMPLETE_LIST_ITEM.test(line)) kept.push(line);
      else if (!isIncompleteListLine(line)) kept.push(line);
    }
    while (kept.length > 0 && isIncompleteListLine(kept[kept.length - 1]!)) {
      kept.pop();
    }
    return kept.join("\n");
  }

  const sentences = splitSentences(clean);
  const kept = sentences.filter((s) => !isTruncatedListTail(s));
  while (kept.length > 0 && isTruncatedListTail(kept[kept.length - 1]!)) {
    kept.pop();
  }
  return kept.join(" ");
}