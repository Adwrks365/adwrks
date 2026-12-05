import type { BudgetReservation } from "./store-types";

/** Server logs only — never returned to clients. */
export function logVisibilityBudgetAdmin(event: string, data: Record<string, unknown>): void {
  console.info("[visibility-budget-admin]", JSON.stringify({ event, at: new Date().toISOString(), ...data }));
}

export function logVisibilityBudgetAcquire(data: {
  ok: boolean;
  reason?: string;
  reservationId?: string;
  reserveUsd?: number;
  reportCount?: number;
  spendReservedUsd?: number;
  spendCommittedUsd?: number;
  route: string;
}): void {
  logVisibilityBudgetAdmin("acquire", data);
}

export function logVisibilityBudgetSettle(data: {
  reservation: BudgetReservation;
  committedUsd: number;
  released: boolean;
  route: string;
  checkId?: string;
  conservative?: boolean;
  overrunUsd?: number;
}): void {
  logVisibilityBudgetAdmin("settle", {
    reservationId: data.reservation.id,
    dayKey: data.reservation.dayKey,
    reservedUsd: data.reservation.reservedUsd,
    committedUsd: data.committedUsd,
    released: data.released,
    conservative: data.conservative ?? false,
    overrunUsd: data.overrunUsd ?? 0,
    route: data.route,
    checkId: data.checkId,
  });
}

export function logVisibilityBudgetOverrun(data: {
  reservationId: string;
  reservedUsd: number;
  committedUsd: number;
  overrunUsd: number;
  route: string;
  checkId?: string;
  conservative: boolean;
}): void {
  logVisibilityBudgetAdmin("overrun_alert", data);
}