import { AsyncLocalStorage } from "node:async_hooks";

export type FullCheckBudgetContext = {
  reservedMicros: number;
  confirmedMicros: number;
  uncertainMicros: number;
  runId: string;
};

export const fullCheckBudgetContext = new AsyncLocalStorage<FullCheckBudgetContext>();

export function addConfirmedApiSpend(micros: number): void {
  if (micros <= 0) return;
  const ctx = fullCheckBudgetContext.getStore();
  if (ctx) ctx.confirmedMicros += micros;
}

export function addUncertainApiSpend(micros: number): void {
  if (micros <= 0) return;
  const ctx = fullCheckBudgetContext.getStore();
  if (ctx) ctx.uncertainMicros += micros;
}

export function fullCheckSpendTotals(): { reservedMicros: number; confirmedMicros: number; uncertainMicros: number } | null {
  const ctx = fullCheckBudgetContext.getStore();
  if (!ctx) return null;
  return {
    reservedMicros: ctx.reservedMicros,
    confirmedMicros: ctx.confirmedMicros,
    uncertainMicros: ctx.uncertainMicros,
  };
}

/** Remaining headroom within the upfront full-check reservation (blocks extra paid calls). */
export function fullCheckCanAffordAdditionalMicros(additionalMicros: number): boolean {
  if (additionalMicros <= 0) return true;
  const ctx = fullCheckBudgetContext.getStore();
  if (!ctx) return true;
  const spent = ctx.confirmedMicros + ctx.uncertainMicros;
  return spent + additionalMicros <= ctx.reservedMicros;
}