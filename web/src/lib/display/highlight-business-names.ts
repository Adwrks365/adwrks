import type { AiRichBlock } from "./strip-markdown";

function normKey(text: string): string {
  return text.replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();
}

export type BusinessNameSegment =
  | { type: "text"; text: string }
  | { type: "name"; text: string; subject: boolean };

export function collectMentionedBusinessNames(blocks: AiRichBlock[], businessName: string | null): string[] {
  const names = new Set<string>();
  const add = (value: string | null | undefined) => {
    const t = value?.trim();
    if (!t || t.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return;
    names.add(t);
  };
  add(businessName);
  for (const block of blocks) {
    if (block.type === "p") continue;
    for (const item of block.items) add(item.name);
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
      subject: normKey(best.name) === subjectKey,
    });
    i = best.start + best.len;
  }
  return out.length ? out : [{ type: "text", text }];
}