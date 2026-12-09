export function parseCalculatorNumber(value: string): number {
  const n = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function formatCalculatorMoney(value: number, locale: string): string {
  return `₪${Math.round(value).toLocaleString(locale)}`;
}

export function formatCalculatorDecimal(value: number, digits = 1): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}