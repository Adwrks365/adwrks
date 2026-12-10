import type { ReactNode } from "react";

type Props = {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: "default" | "new" | "progress" | "won";
};

export function AdminKpiCard({ label, value, icon, tone = "default" }: Props) {
  return (
    <article className={`admin-kpi admin-kpi--card admin-kpi--${tone}`}>
      <div className="admin-kpi__top">
        <span className="admin-kpi__icon" aria-hidden>
          {icon}
        </span>
        <span className="admin-kpi-label">{label}</span>
      </div>
      <div className="admin-kpi-value">{value}</div>
    </article>
  );
}