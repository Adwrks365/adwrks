import type { AiRichBlock } from "./strip-markdown";
import { businessNamesInMarkdownSource } from "./strip-markdown";

function normKey(text: string): string {
  return text.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
}

function isLikelyIntroPhrase(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  const key = normKey(t);
  if (key.length > 52) return true;
  if (/[?:]\s*$/.test(t)) return true;
  if (/(הנה|להלן|כמה|לפני|here are|recommended)/iu.test(key) && /(חברות|companies|moving)/iu.test(key)) {
    return true;
  }
  return false;
}

const PROSE_NAME_BEFORE_DASH =
  /([\p{L}\p{N}][\p{L}\p{N}''.\s]{1,55}?)\s+(?:[—–-]\s+|:\s+)(?=[\p{L}\p{N}])/gu;

export type BusinessNameSegment =
  | { type: "text"; text: string }
  | { type: "name"; text: string; subject: boolean };

export function businessNameIsSubject(name: string, subjectName: string | null): boolean {
  if (!subjectName) return false;
  return isSubjectName(name, normKey(subjectName));
}

function isSubjectName(name: string, subjectKey: string): boolean {
  if (!subjectKey) return false;
  const key = normKey(name);
  if (key === subjectKey) return true;
  if (key.length >= 4 && subjectKey.includes(key)) return true;
  if (subjectKey.length >= 4 && key.includes(subjectKey)) return true;
  return false;
}

export function collectMentionedBusinessNames(
  blocks: AiRichBlock[],
  businessName: string | null,
  rawSource?: string,
): string[] {
  const names = new Set<string>();
  const add = (value: string | null | undefined) => {
    const t = value?.trim();
    if (!t || isLikelyIntroPhrase(t)) return;
    if (t.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return;
    names.add(t);
  };
  add(businessName);
  if (rawSource) for (const n of businessNamesInMarkdownSource(rawSource)) add(n);
  for (const block of blocks) {
    if (block.type === "p") {
      for (const m of block.text.matchAll(PROSE_NAME_BEFORE_DASH)) add(m[1]!.trim());
    } else {
      for (const item of block.items) {
        add(item.name);
        for (const m of item.detail.matchAll(PROSE_NAME_BEFORE_DASH)) add(m[1]!.trim());
      }
    }
  }
  return [...names].sort((a, b) => b.length - a.length);
}

/** Longest-match-first pass so nested names do not split each other. */
export function segmentBusinessNames(text: string, names: string[], subjectKey: string): BusinessNameSegment[] {
  if (!text || names.length === 0) return [{ type: "text", text }];
  const sorted = [...names].filter(Boolean).sort((a, b) => b.length - a.length);
  const out: BusinessNameSegment[] = [];
  let i = 0;
  while (i < text.length) {
    let best: { start: number; len: number; name: string } | null = null;
    for (const name of sorted) {
      const idx = text.indexOf(name, i);
      if (idx === -1) continue;
      if (!best || idx < best.start || (idx === best.start && name.length > best.len)) {
        best = { start: idx, len: name.length, name };
      }
    }
    if (!best) {
      out.push({ type: "text", text: text.slice(i) });
      break;
    }
    if (best.start > i) out.push({ type: "text", text: text.slice(i, best.start) });
    out.push({
      type: "name",
      text: best.name,
      subject: isSubjectName(best.name, subjectKey),
    });
    i = best.start + best.len;
  }
  return out.length ? out : [{ type: "text", text }];
}