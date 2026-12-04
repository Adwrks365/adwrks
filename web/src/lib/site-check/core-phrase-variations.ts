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