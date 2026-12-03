const URL_IN_TEXT = /https?:\/\/[^\s)\]>"'»«]+/gi;
const ENCODED_RUN = /\S*(?:%[0-9A-F]{2}){2,}\S*/gi;
const LIST_LINE = /^\s*(?:(\d+)[.)]|[-*•])\s+(.+)$/;
const INLINE_NUMBERED = /(?:^|\s)\d+[.)]\s+(?=\S)/g;

/** Remove Markdown noise — including broken links and markers left by truncation. */
export function stripMarkdownForDisplay(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\[([^\]\n]+)\]\([^)\n]*\)?/g, "$1")
    .replace(/\[([^\]\n]{1,160})\]/g, "$1")
    .replace(/[[\]]/g, "")
    .replace(/[«»]/g, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/__([^_\n]+)__/g, "$1")
    .replace(/\*\*|__/g, "")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1$2")
    .replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,;:!?]|$)/g, "$1$2")
    .replace(/(^|\s)[*_](?=\S)/gm, "$1")
    .replace(/(?<=\S)[*_](?=\s|$|[.,;:!?)])/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/`/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Strip raw and percent-encoded URLs from prose (links belong in source buttons). */
export function stripUrlsFromDisplay(text: string): string {
  return text
    .replace(URL_IN_TEXT, "")
    .replace(ENCODED_RUN, "")
    .replace(/\s*\(\s*(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+\s*\)/gi, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\(\s*$/gm, "")
    .replace(/^\s*\)/gm, "")
    .replace(/[ \t]+([,.;:])/g, "$1")
    .replace(/[ \t]{2,}/g, " ")
    .split("\n")
    .map((l) => l.trim())
    .join("\n")
    .trim();
}

export function cleanAiText(text: string): string {
  return stripUrlsFromDisplay(stripMarkdownForDisplay(text));
}

function isTruncatedListTail(sentence: string): boolean {
  const s = sentence.trim();
  if (!s) return true;
  if (/:\s*\d+\.?\s*$/.test(s)) return true;
  if (/(?:include|כולל\S*)(?:\s+בדרך כלל)?\s*:\s*$/i.test(s)) return true;
  return false;
}

function splitSentences(text: string): string[] {
  const normalized = text.replace(/\n+/g, " ").trim();
  if (!normalized) return [];
  const parts = normalized.split(/(?<=[.!?])\s+/).filter((p) => p.trim().length > 0);
  return parts.length > 0 ? parts : [normalized];
}

export type AiAnswerBlock =
  | { type: "p"; text: string }
  | { type: "ol" | "ul"; items: string[] };

function explodeInlineList(line: string): { intro: string; items: string[] } | null {
  const matches = [...line.matchAll(INLINE_NUMBERED)];
  if (matches.length < 2) return null;
  const first = matches[0]!.index ?? 0;
  const intro = line.slice(0, first).trim();
  const items = line
    .slice(first)
    .split(/(?:^|\s)\d+[.)]\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return { intro, items };
}

function meaningful(text: string): boolean {
  return text.replace(/[^\p{L}\p{N}]/gu, "").length >= 3;
}

/** Paragraphs and lists for «Answer details» — drops empty list stubs and dangling list intros. */
export function aiAnswerBlocks(text: string): AiAnswerBlock[] {
  const clean = cleanAiText(text);
  if (!clean) return [];
  const blocks: AiAnswerBlock[] = [];
  let para: string[] = [];
  const flushPara = () => {
    const joined = para.join(" ").replace(/\s+/g, " ").trim();
    if (meaningful(joined)) blocks.push({ type: "p", text: joined });
    para = [];
  };
  const pushItem = (ordered: boolean, item: string) => {
    if (!meaningful(item)) return;
    const last = blocks[blocks.length - 1];
    const type = ordered ? "ol" : "ul";
    if (last && last.type === type) last.items.push(item);
    else blocks.push({ type, items: [item] });
  };

  for (const rawLine of clean.split("\n")) {
    const line = rawLine.trim();
    if (!line) {
      flushPara();
      continue;
    }
    const listMatch = line.match(LIST_LINE);
    if (listMatch) {
      flushPara();
      pushItem(Boolean(listMatch[1]), listMatch[2]!.trim());
      continue;
    }
    const inline = explodeInlineList(line);
    if (inline) {
      if (inline.intro) para.push(inline.intro);
      flushPara();
      for (const item of inline.items) pushItem(true, item);
      continue;
    }
    para.push(line);
  }
  flushPara();

  while (blocks.length > 0) {
    const last = blocks[blocks.length - 1]!;
    if (last.type === "p" && isTruncatedListTail(last.text)) {
      const sentences = splitSentences(last.text);
      const kept = sentences.filter((s) => !isTruncatedListTail(s));
      if (kept.length > 0 && kept.length < sentences.length) {
        last.text = kept.join(" ");
        break;
      }
      blocks.pop();
      continue;
    }
    break;
  }
  return blocks;
}

export type AiListEntry = { name: string | null; detail: string; links: string[] };
export type AiRichBlock = { type: "p"; text: string } | { type: "ol" | "ul"; items: AiListEntry[] };

const LEADING_NAME = [
  /^\s*\*\*\s*\[([^\]\n]{2,80})\]\([^)\n]*\)\s*\*\*/,
  /^\s*\[\s*\*\*([^*\n]{2,80})\*\*\s*\]\([^)\n]*\)/,
  /^\s*\*\*([^*\n]{2,80})\*\*/,
  /^\s*\[([^\]\n]{2,80})\]\([^)\n]*\)/,
  /^\s*__([^_\n]{2,80})__/,
  /^\s*_([^_\n]{2,80})_(?=[\s(—–:-]|$)/,
];
const MD_LINK_URL = /\]\((https?:\/\/[^)\s]+)\)/g;
const NAME_SEPARATOR = /^([^—–:]{2,60}?)\s+[—–-]\s+(.+)$/;

function normKey(text: string): string {
  return text.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
}

export function listLineMeta(body: string): { name: string | null; links: string[] } {
  let name: string | null = null;
  for (const re of LEADING_NAME) {
    const m = body.match(re);
    if (m?.[1]) {
      name = cleanAiText(m[1]).replace(/[:\s]+$/, "").trim() || null;
      break;
    }
  }
  const links = new Set<string>();
  for (const m of body.matchAll(MD_LINK_URL)) links.add(m[1]!);
  for (const m of body.replace(MD_LINK_URL, "]").matchAll(URL_IN_TEXT)) links.add(m[0]!.replace(/[.,;]+$/, ""));
  return { name, links: [...links] };
}

function toEntry(item: string, meta: { name: string | null; links: string[] } | undefined): AiListEntry {
  const links = meta?.links ?? [];
  const name = meta?.name;
  if (name && normKey(item).startsWith(normKey(name))) {
    const detail = item.slice(name.length).replace(/^[\s—–\-:,.]+/, "").trim();
    return { name, detail, links };
  }
  const sep = item.match(NAME_SEPARATOR);
  if (sep && sep[1]!.split(/\s+/).length <= 6) return { name: sep[1]!.trim(), detail: sep[2]!.trim(), links };
  return { name: null, detail: item, links };
}

/**
 * Like aiAnswerBlocks, but list items keep the business name (bold / linked in the answer) and the
 * links that appeared on that line, so each business can be shown on its own line with its source.
 */
/** Business names from markdown lines (lists, bold labels) before display cleanup. */
export function businessNamesInMarkdownSource(text: string): string[] {
  const names = new Set<string>();
  const add = (value: string | null | undefined) => {
    const t = value?.trim().replace(/[:\s]+$/, "").trim();
    if (!t || t.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return;
    if (t.length > 52 || /(?:הנה|להלן|כמה|here are).*(?:חברות|companies)/iu.test(t)) return;
    names.add(t);
  };
  const source = text.replace(/\r\n/g, "\n");
  for (const line of source.split("\n")) {
    add(listLineMeta(line).name);
    for (const m of line.matchAll(/\*\*([^*\n]{2,80})\*\*/g)) add(cleanAiText(m[1]!));
    const sep = line.match(NAME_SEPARATOR);
    if (sep && sep[1]!.split(/\s+/).length <= 6) add(cleanAiText(sep[1]!));
  }
  return [...names].sort((a, b) => b.length - a.length);
}

export function aiAnswerRichBlocks(text: string): AiRichBlock[] {
  const meta = new Map<string, { name: string | null; links: string[] }>();
  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const m = line.match(LIST_LINE);
    if (!m) continue;
    const key = normKey(cleanAiText(m[2]!));
    if (key && !meta.has(key)) meta.set(key, listLineMeta(m[2]!));
  }
  return aiAnswerBlocks(text).map((b) =>
    b.type === "p" ? b : { type: b.type, items: b.items.map((item) => toEntry(item, meta.get(normKey(item)))) },
  );
}

/** Plain text of the detail body (paragraphs and list items on their own lines). */
export function aiAnswerBodyForDisplay(text: string): string {
  return aiAnswerBlocks(text)
    .flatMap((b) => (b.type === "p" ? [b.text] : b.items.map((item, i) => (b.type === "ol" ? `${i + 1}. ${item}` : item))))
    .join("\n");
}

/** One or two complete sentences — never cut mid-sentence, never a bare list intro. */
export function aiAnswerTeaser(text: string, maxSentences = 2, softMaxChars = 220): string {
  const blocks = aiAnswerBlocks(text);
  const sentences = blocks
    .flatMap((b) => (b.type === "p" ? splitSentences(b.text) : []))
    .filter((s) => !isTruncatedListTail(s) && !/:\s*$/.test(s) && s.replace(/[^\p{L}\p{N}]/gu, "").length >= 6);
  const out: string[] = [];
  for (const s of sentences) {
    if (out.length >= maxSentences) break;
    if (out.length > 0 && out.join(" ").length + s.length > softMaxChars) break;
    out.push(s);
  }
  if (out.length > 0) return out.join(" ");
  for (const b of blocks) {
    if (b.type !== "p") return b.items[0] ?? "";
  }
  return "";
}

export function firstPlainSentences(text: string, maxSentences = 2): string {
  return aiAnswerTeaser(text, maxSentences);
}
