import { validateVisibilityBudgetConfig, visibilityBudgetStoreMode } from "./config";
import { createMemoryVisibilityBudgetStore } from "./store-memory";
import { createSupabaseVisibilityBudgetStore } from "./store-supabase";
import type { VisibilityBudgetStore } from "./store-types";

let cached: VisibilityBudgetStore | null = null;

export function isVisibilityBudgetStoreReady(): boolean {
  return validateVisibilityBudgetConfig().ok;
}

export function getVisibilityBudgetStore(): VisibilityBudgetStore | null {
  if (!validateVisibilityBudgetConfig().ok) {
    return null;
  }
  if (cached) return cached;
  cached =
    visibilityBudgetStoreMode() === "supabase"
      ? createSupabaseVisibilityBudgetStore()
      : createMemoryVisibilityBudgetStore();
  return cached;
}

export function __setVisibilityBudgetStoreForTests(store: VisibilityBudgetStore | null): void {
  cached = store;
}

export function __resetVisibilityBudgetStoreCache(): void {
  cached = null;
}