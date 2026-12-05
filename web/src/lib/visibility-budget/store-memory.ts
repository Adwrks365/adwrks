import { randomUUID } from "node:crypto";
import type {
  BudgetAcquireResult,
  BudgetDaySnapshot,
  BudgetReservation,
  VisibilityBudgetStore,
} from "./store-types";

type DayState = {
  reportCount: number;
  spendReservedUsd: number;
  spendCommittedUsd: number;
  reservations: Map<
    string,
    {
      reservedUsd: number;
      finalizedUsd: number | null;
      overrunUsd: number;
      finalized: boolean;
      released: boolean;
    }
  >;
  spendOverrunUsd: number;
};

const globalRef = globalThis as typeof globalThis & {
  __adwrksVisibilityBudgetMemory?: Map<string, DayState>;
  __adwrksVisibilityBudgetMutex?: Promise<void>;
};

function days(): Map<string, DayState> {
  if (!globalRef.__adwrksVisibilityBudgetMemory) {
    globalRef.__adwrksVisibilityBudgetMemory = new Map();
  }
  return globalRef.__adwrksVisibilityBudgetMemory;
}

async function withMutex<T>(fn: () => Promise<T> | T): Promise<T> {
  const prev = globalRef.__adwrksVisibilityBudgetMutex ?? Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  globalRef.__adwrksVisibilityBudgetMutex = prev.then(() => gate);
  await prev;
  try {
    return await fn();
  } finally {
    release();
  }
}

function dayState(dayKey: string): DayState {
  const map = days();
  let row = map.get(dayKey);
  if (!row) {
    row = {
      reportCount: 0,
      spendReservedUsd: 0,
      spendCommittedUsd: 0,
      spendOverrunUsd: 0,
      reservations: new Map(),
    };
    map.set(dayKey, row);
  }
  return row;
}

export function resetMemoryVisibilityBudgetStore(): void {
  days().clear();
}

export function createMemoryVisibilityBudgetStore(): VisibilityBudgetStore {
  return {
    async acquire(input): Promise<BudgetAcquireResult> {
      return withMutex(() => {
        const row = dayState(input.dayKey);
        const total =
          row.spendReservedUsd + row.spendCommittedUsd + Math.max(0, input.reserveUsd);
        if (input.reportDelta > 0 && row.reportCount + input.reportDelta > input.maxReports) {
          return {
            ok: false,
            reason: "site_daily_limit",
            reportCount: row.reportCount,
            spendReservedUsd: row.spendReservedUsd,
            spendCommittedUsd: row.spendCommittedUsd,
          };
        }
        if (total > input.maxSpendUsd) {
          return {
            ok: false,
            reason: "budget_exhausted",
            reportCount: row.reportCount,
            spendReservedUsd: row.spendReservedUsd,
            spendCommittedUsd: row.spendCommittedUsd,
          };
        }
        const id = randomUUID();
        const reservedUsd = Math.max(0, input.reserveUsd);
        row.reportCount += Math.max(0, input.reportDelta);
        row.spendReservedUsd += reservedUsd;
        row.reservations.set(id, {
          reservedUsd,
          finalizedUsd: null,
          overrunUsd: 0,
          finalized: false,
          released: false,
        });
        const reservation: BudgetReservation = {
          id,
          dayKey: input.dayKey,
          reservedUsd,
        };
        return {
          ok: true,
          reservation,
          reportCount: row.reportCount,
          spendReservedUsd: row.spendReservedUsd,
          spendCommittedUsd: row.spendCommittedUsd,
        };
      });
    },

    async finalize(reservationId, committedUsd) {
      return withMutex(() => {
        for (const row of days().values()) {
          const res = row.reservations.get(reservationId);
          if (!res) continue;
          if (res.finalized) {
            return {
              ok: true,
              noop: true,
              committedUsd: res.finalizedUsd ?? 0,
              overrunUsd: res.overrunUsd,
            };
          }
          if (res.released) {
            return { ok: true, noop: true };
          }
          const commit = Math.max(0, committedUsd);
          const overrun = Math.max(0, commit - res.reservedUsd);
          row.spendReservedUsd = Math.max(0, row.spendReservedUsd - res.reservedUsd);
          row.spendCommittedUsd += commit;
          row.spendOverrunUsd += overrun;
          res.finalized = true;
          res.finalizedUsd = commit;
          res.overrunUsd = overrun;
          return {
            ok: true,
            committedUsd: commit,
            overrunUsd: overrun,
            overBudget: overrun > 0,
          };
        }
        return { ok: false };
      });
    },

    async release(reservationId) {
      return withMutex(() => {
        for (const row of days().values()) {
          const res = row.reservations.get(reservationId);
          if (!res) continue;
          if (res.finalized) {
            return { ok: true, noop: true, committedUsd: res.finalizedUsd ?? 0 };
          }
          if (res.released) {
            return { ok: true, noop: true };
          }
          row.spendReservedUsd = Math.max(0, row.spendReservedUsd - res.reservedUsd);
          res.released = true;
          return { ok: true };
        }
        return { ok: false };
      });
    },

    async snapshot(dayKey) {
      const row = days().get(dayKey);
      if (!row) {
        return {
          dayKey,
          reportCount: 0,
          spendReservedUsd: 0,
          spendCommittedUsd: 0,
        };
      }
      const snap: BudgetDaySnapshot = {
        dayKey,
        reportCount: row.reportCount,
        spendReservedUsd: row.spendReservedUsd,
        spendCommittedUsd: row.spendCommittedUsd,
      };
      return snap;
    },
  };
}