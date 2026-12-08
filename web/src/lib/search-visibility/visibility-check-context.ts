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