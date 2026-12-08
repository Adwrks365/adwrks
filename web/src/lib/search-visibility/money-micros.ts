/** USD amounts as integer micro-dollars (1 USD = 1_000_000 micros). */
export function usdToMicros(usd: number): number {
  if (!Number.isFinite(usd) || usd < 0) return 0;
  return Math.round(usd * 1_000_000);
}

export function microsToUsd(micros: number): number {
  return micros / 1_000_000;
}

/** Sentinel: explicit env value was present but not a valid budget. */
export const INVALID_VISIBILITY_BUDGET_MICROS = -1;

/**
 * `_MICROS` env vars: non-negative integer micro-dollars only.
 * Returns null when unset/empty/invalid.
 */
export function parseMicrosEnvValue(value: string | undefined): number | null {
  if (value == null || !value.trim()) return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

/**
 * `_USD` env vars: dollar amounts (`1`, `1.0`, `0.05`, `2` → converted to micros in code).
 * Missing/blank → fallbackMicros. Invalid/negative → INVALID_VISIBILITY_BUDGET_MICROS.
 */
export function parseUsdEnvToMicros(value: string | undefined, fallbackMicros: number): number {
  if (value == null || !value.trim()) return fallbackMicros;
  const usd = Number.parseFloat(value.trim());
  if (!Number.isFinite(usd) || usd < 0) return INVALID_VISIBILITY_BUDGET_MICROS;
  return usdToMicros(usd);
}

export function resolveVisibilityBudgetMicros(
  microsEnv: string | undefined,
  usdEnv: string | undefined,
  fallbackMicros: number,
): number {
  const fromMicros = parseMicrosEnvValue(microsEnv);
  if (fromMicros !== null) return fromMicros;
  return parseUsdEnvToMicros(usdEnv, fallbackMicros);
}

export function isValidVisibilityBudgetMicros(micros: number): boolean {
  return Number.isFinite(micros) && micros >= 0 && micros !== INVALID_VISIBILITY_BUDGET_MICROS;
}

/** @deprecated Use parseUsdEnvToMicros / resolveVisibilityBudgetMicros. */
export function parseUsdMicrosEnv(value: string | undefined, fallbackMicros: number): number {
  return parseUsdEnvToMicros(value, fallbackMicros);
}