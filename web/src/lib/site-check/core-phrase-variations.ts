import { serviceKey } from "@/lib/business-visibility/service-phrases";

/** Significant tokens shared between two service labels (same product family). */
export function sharesServiceFamily(a: string, b: string): boolean {
  const ka = serviceKey(a);
  const kb = serviceKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  if (ka.includes(kb) || kb.includes(ka)) return true;
  const wa = ka.split(" ").filter((w) => w.length >= 3);
  const wb = new Set(kb.split(" ").filter((w) => w.length >= 3));
  let shared = 0;
  for (const w of wa) {
    if (wb.has(w)) shared += 1;
  }
  return shared >= 2 || (shared >= 1 && Math.min(wa.length, wb.size) <= 2);
}

export function orderByCoreService(services: readonly string[], core: string): string[] {
  const rest = services.filter((s) => s !== core);
  const related = rest.filter((s) => sharesServiceFamily(s, core));
  const other = rest.filter((s) => !sharesServiceFamily(s, core));
  return [core, ...related, ...other];
}

const VALUABLE_PHRASE_MARKERS = /עם\s+מים|מים\s+חמימים|במרכז|central\s+israel/i;

function stripLocalitySuffix(text: string): string {
  return text
    .replace(/\s+ב[\u0590-\u05ea][\u0590-\u05ea\s\-']*$/u, "")
    .replace(/\s+in\s+[\p{L}\p{N}\s\-]+$/iu, "")
    .trim();
}

function comparableServiceKey(text: string): string {
  return serviceKey(stripLocalitySuffix(text));
}

function hasLocalitySuffix(text: string): boolean {
  return /\s+ב[\u0590-\u05ea]/u.test(text) || /\s+in\s+/i.test(text);
}

function subsumedServiceKeys(a: string, b: string): boolean {
  const [shorter, longer] = a.length <= b.length ? [a, b] : [b, a];
  if (shorter.length < 4) return false;
  if (longer.includes(shorter)) return true;
  const shortTokens = shorter.split(" ").filter((w) => w.length >= 3);
  const longTokens = new Set(longer.split(" ").filter((w) => w.length >= 3));
  if (shortTokens.length < 2 || longTokens.size <= shortTokens.length) return false;
  return shortTokens.every((w) => longTokens.has(w));
}

/** Distinct modifiers worth a separate search slot (e.g. water massage vs generic head massage). */
export function isValuablePhraseVariation(a: string, b: string): boolean {
  const ma = VALUABLE_PHRASE_MARKERS.test(a);
  const mb = VALUABLE_PHRASE_MARKERS.test(b);
  if (ma !== mb) return true;

  if (hasLocalitySuffix(a) !== hasLocalitySuffix(b)) return true;

  const ka = comparableServiceKey(a);
  const kb = comparableServiceKey(b);
  const wa = new Set(ka.split(" ").filter((w) => w.length >= 3));
  const wb = new Set(kb.split(" ").filter((w) => w.length >= 3));
  const onlyA = [...wa].filter((w) => !wb.has(w));
  const onlyB = [...wb].filter((w) => !wa.has(w));
  const distinct = [...onlyA, ...onlyB];
  if (distinct.some((w) => /מים|יפני|פנים|גוף|דיר|מרכז/i.test(w))) return true;
  if (onlyA.length >= 1 && onlyB.length >= 1) return true;
  return false;
}

/** True when candidate would waste a slot next to phrases already queued. */
export function isSemanticallyRedundantPhrase(candidate: string, accepted: readonly string[]): boolean {
  const kc = comparableServiceKey(candidate);
  for (const prev of accepted) {
    const kp = comparableServiceKey(prev);
    if (kc === kp) return true;
    if (isValuablePhraseVariation(candidate, prev)) continue;
    if (subsumedServiceKeys(kp, kc) || subsumedServiceKeys(kc, kp)) return true;
  }
  return false;
}