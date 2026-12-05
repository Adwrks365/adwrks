export type BudgetReservation = {
  id: string;
  dayKey: string;
  reservedUsd: number;
};

export type BudgetAcquireResult =
  | {
      ok: true;
      reservation: BudgetReservation;
      reportCount: number;
      spendReservedUsd: number;
      spendCommittedUsd: number;
    }
  | {
      ok: false;
      reason: "site_daily_limit" | "budget_exhausted" | "store_unavailable" | "invalid_args";
      reportCount?: number;
      spendReservedUsd?: number;
      spendCommittedUsd?: number;
    };

export type BudgetDaySnapshot = {
  dayKey: string;
  reportCount: number;
  spendReservedUsd: number;
  spendCommittedUsd: number;
};

export interface VisibilityBudgetStore {
  acquire(input: {
    dayKey: string;
    reportDelta: number;
    reserveUsd: number;
    maxReports: number;
    maxSpendUsd: number;
  }): Promise<BudgetAcquireResult>;

  finalize(
    reservationId: string,
    committedUsd: number,
  ): Promise<{
    ok: boolean;
    noop?: boolean;
    committedUsd?: number;
    overrunUsd?: number;
    overBudget?: boolean;
  }>;

  release(reservationId: string): Promise<{ ok: boolean; noop?: boolean; committedUsd?: number }>;

  snapshot(dayKey: string): Promise<BudgetDaySnapshot | null>;
}