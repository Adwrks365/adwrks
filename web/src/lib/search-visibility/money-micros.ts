/** USD amounts as integer micro-dollars (1 USD = 1_000_000 micros). */
export function usdToMicros(usd: number): number {
  if (!Number.isFinite(usd) || usd < 0) return 0;
  return Math.round(usd * 1_000_000);
}

export function microsToUsd(micros: number): number {
  return micros / 1_000_000;
}

export function parseUsdMicrosEnv(value: string | undefined, fallbackMicros: number): number {
  if (value == null || !value.trim()) return fallbackMicros;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Math.max(0, Number.parseInt(trimmed, 10));
  const usd = Number.parseFloat(trimmed);
  if (!Number.isFinite(usd)) return fallbackMicros;
  return usdToMicros(usd);
}