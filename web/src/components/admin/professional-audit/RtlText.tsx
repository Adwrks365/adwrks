"use client";

/** Isolate LTR segments (URLs, IDs) inside RTL paragraphs. */
export function BdiLtr({ children }: { children: React.ReactNode }) {
  return (
    <bdi dir="ltr" style={{ unicodeBidi: "isolate" }}>
      {children}
    </bdi>
  );
}

export function MoneyUsd({ amount }: { amount: number }) {
  return (
    <span>
      <BdiLtr>${amount.toFixed(2)}</BdiLtr>
    </span>
  );
}