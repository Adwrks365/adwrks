/**
 * Mock professional budget ledger (in-memory per server instance).
 * Not approved for production spend — tests + Preview orchestration only.
 * Public visibility $1/day is NOT touched.
 */

import {
  PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD,
  PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
} from "./budget-config";

export type ProfessionalBudgetSnapshot = {
  dailyRemainingUsd: number;
  monthlyRemainingUsd: number;
  perRunCapUsd: number;
  reservedUsd: number;
};

const ledger = {
  dayKey: "",
  monthKey: "",
  dailySpentUsd: 0,
  monthlySpentUsd: 0,
  reservations: new Map<string, number>(),
};

function dayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function monthKey(d = new Date()) {
  return d.toISOString().slice(0, 7);
}

function rollKeys() {
  const d = dayKey();
  const m = monthKey();
  if (ledger.dayKey !== d) {
    ledger.dayKey = d;
    ledger.dailySpentUsd = 0;
  }
  if (ledger.monthKey !== m) {
    ledger.monthKey = m;
    ledger.monthlySpentUsd = 0;
  }
}

export function professionalBudgetSnapshot(): ProfessionalBudgetSnapshot {
  rollKeys();
  const reservedUsd = [...ledger.reservations.values()].reduce((a, b) => a + b, 0);
  return {
    dailyRemainingUsd: Math.max(0, PROFESSIONAL_AUDIT_PROPOSED_DAILY_USD - ledger.dailySpentUsd - reservedUsd),
    monthlyRemainingUsd: Math.max(0, PROFESSIONAL_AUDIT_PROPOSED_MONTHLY_USD - ledger.monthlySpentUsd - reservedUsd),
    perRunCapUsd: PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD,
    reservedUsd,
  };
}

export type ReserveResult = { ok: true; reservedUsd: number } | { ok: false; code: "per_run_cap" | "daily_cap" | "monthly_cap" };

export function reserveProfessionalBudget(checkId: string, estimateUsd: number): ReserveResult {
  rollKeys();
  if (estimateUsd > PROFESSIONAL_AUDIT_PROPOSED_PER_RUN_USD) return { ok: false, code: "per_run_cap" };
  const snap = professionalBudgetSnapshot();
  if (estimateUsd > snap.dailyRemainingUsd) return { ok: false, code: "daily_cap" };
  if (estimateUsd > snap.monthlyRemainingUsd) return { ok: false, code: "monthly_cap" };
  ledger.reservations.set(checkId, estimateUsd);
  return { ok: true, reservedUsd: estimateUsd };
}

export function settleProfessionalBudget(checkId: string, actualUsd: number): void {
  rollKeys();
  const reserved = ledger.reservations.get(checkId) ?? 0;
  ledger.reservations.delete(checkId);
  const charge = Math.min(reserved, actualUsd);
  ledger.dailySpentUsd += charge;
  ledger.monthlySpentUsd += charge;
}

export function releaseProfessionalBudget(checkId: string): void {
  ledger.reservations.delete(checkId);
}