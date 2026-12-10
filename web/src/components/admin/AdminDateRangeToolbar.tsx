"use client";

import {
  DEFAULT_DASHBOARD_PRESET,
  type DashboardDatePreset,
  rangeForPreset,
} from "@/lib/admin/date-range-presets";

type Props = {
  preset: DashboardDatePreset;
  from: string;
  to: string;
  onPresetChange: (preset: DashboardDatePreset, from: string, to: string) => void;
  onCustomFromChange: (from: string) => void;
  onCustomToChange: (to: string) => void;
  onApply: () => void;
  busy?: boolean;
  activeRangeLabel?: string | null;
};

const PRESETS: { id: Exclude<DashboardDatePreset, "custom">; label: string }[] = [
  { id: "today", label: "היום" },
  { id: "7d", label: "7 ימים" },
  { id: "30d", label: "30 ימים" },
  { id: "month", label: "החודש" },
];

export function AdminDateRangeToolbar({
  preset,
  from,
  to,
  onPresetChange,
  onCustomFromChange,
  onCustomToChange,
  onApply,
  busy,
  activeRangeLabel,
}: Props) {
  function selectPreset(id: Exclude<DashboardDatePreset, "custom">) {
    const r = rangeForPreset(id);
    onPresetChange(id, r.from, r.to);
  }

  function resetDefault() {
    const r = rangeForPreset(DEFAULT_DASHBOARD_PRESET);
    onPresetChange(DEFAULT_DASHBOARD_PRESET, r.from, r.to);
  }

  return (
    <div className="admin-date-toolbar-block">
      {activeRangeLabel ? (
        <p className="admin-date-toolbar__active" aria-live="polite">
          טווח פעיל: <strong>{activeRangeLabel}</strong>
        </p>
      ) : null}
      <div className="admin-date-toolbar">
      <DateRangePresetButtons
        preset={preset}
        onSelect={selectPreset}
        onCustom={() => onPresetChange("custom", from, to)}
      />
      {preset === "custom" ? (
        <div className="admin-date-toolbar__custom">
          <div className="admin-field admin-field--toolbar">
            <label className="admin-label" htmlFor="dash-from">
              מתאריך
            </label>
            <input
              id="dash-from"
              className="admin-input admin-input--toolbar"
              type="date"
              value={from}
              onChange={(e) => onCustomFromChange(e.target.value)}
              disabled={busy}
            />
          </div>
          <div className="admin-field admin-field--toolbar">
            <label className="admin-label" htmlFor="dash-to">
              עד תאריך
            </label>
            <input
              id="dash-to"
              className="admin-input admin-input--toolbar"
              type="date"
              value={to}
              onChange={(e) => onCustomToChange(e.target.value)}
              disabled={busy}
            />
          </div>
        </div>
      ) : null}
      <div className="admin-date-toolbar__actions">
        <button type="button" className="admin-btn admin-btn--primary admin-btn--toolbar" onClick={onApply} disabled={busy}>
          עדכון
        </button>
        <button type="button" className="admin-btn admin-btn--ghost admin-btn--toolbar" onClick={resetDefault} disabled={busy}>
          איפוס
        </button>
      </div>
      </div>
    </div>
  );
}

function DateRangePresetButtons({
  preset,
  onSelect,
  onCustom,
}: {
  preset: DashboardDatePreset;
  onSelect: (id: Exclude<DashboardDatePreset, "custom">) => void;
  onCustom: () => void;
}) {
  return (
    <div className="admin-segment" role="group" aria-label="טווח תאריכים">
      {PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          className={`admin-segment__btn${preset === p.id ? " is-active" : ""}`}
          onClick={() => onSelect(p.id)}
        >
          {p.label}
        </button>
      ))}
      <button
        type="button"
        className={`admin-segment__btn${preset === "custom" ? " is-active" : ""}`}
        onClick={onCustom}
      >
        טווח מותאם
      </button>
    </div>
  );
}