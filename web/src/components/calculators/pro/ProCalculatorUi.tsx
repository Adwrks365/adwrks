"use client";

import type { ReactNode } from "react";

export function ProField({
  label,
  hint,
  optional,
  children,
}: {
  label: string;
  hint?: string;
  optional?: string;
  children: ReactNode;
}) {
  return (
    <label className="pro-calc-field">
      <span className="pro-calc-field-label">
        {label}
        {optional ? <span className="pro-calc-field-optional"> ({optional})</span> : null}
      </span>
      {hint ? <span className="pro-calc-field-hint">{hint}</span> : null}
      {children}
    </label>
  );
}

export function ProNumberInput({
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}) {
  return (
    <input
      className="pro-calc-input"
      type="number"
      inputMode="decimal"
      value={value}
      min={min}
      max={max}
      step={step}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function ProModeToggle({
  ariaLabel,
  value,
  onChange,
  options,
}: {
  ariaLabel: string;
  value: string;
  onChange: (id: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <div className="pro-calc-mode" role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`pro-calc-mode-btn${value === opt.id ? " is-active" : ""}`}
          aria-pressed={value === opt.id}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function ProResultsHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="pro-calc-results-head">
      <h2 className="pro-calc-results-title">{title}</h2>
      {subtitle ? <p className="pro-calc-results-sub">{subtitle}</p> : null}
    </header>
  );
}

export function ProKpiHero({ label, value }: { label: string; value: string }) {
  return (
    <div className="pro-calc-kpi-hero">
      <span className="pro-calc-kpi-hero-label">{label}</span>
      <span className="pro-calc-kpi-hero-value">{value}</span>
    </div>
  );
}

export function ProKpiGrid({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="pro-calc-kpi-grid">
      {items.map((item) => (
        <div key={item.label} className="pro-calc-kpi-card">
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProResultsEmpty({ message }: { message: string }) {
  return <p className="pro-calc-results-empty">{message}</p>;
}

export function ProNote({ children }: { children: ReactNode }) {
  return <p className="pro-calc-note">{children}</p>;
}

export function ProCompareBars({
  rows,
}: {
  rows: { label: string; value: number; tone: "spend" | "revenue" | "neutral" }[];
}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div className="pro-calc-bars" aria-hidden="true">
      {rows.map((row) => (
        <div key={row.label} className="pro-calc-bar-row">
          <span className="pro-calc-bar-label">{row.label}</span>
          <div className="pro-calc-bar-track">
            <div
              className={`pro-calc-bar-fill pro-calc-bar-fill--${row.tone}`}
              style={{ width: `${Math.min(100, (row.value / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}