import type { ReactNode } from "react";

type Item = { label: string; value: number };

export function AdminBarChart({
  title,
  titleIcon,
  items,
  emptyLabel,
}: {
  title: string;
  titleIcon?: ReactNode;
  items: Item[];
  emptyLabel: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const hasData = items.some((i) => i.value > 0);

  return (
    <section className="admin-chart" aria-labelledby={`chart-${title}`}>
      <h3 id={`chart-${title}`} className="admin-h3 admin-h3--with-icon">
        {titleIcon ? <span className="admin-h3__icon">{titleIcon}</span> : null}
        {title}
      </h3>
      {!hasData ? (
        <div className="admin-chart-empty-box">
          <p className="admin-chart-empty">{emptyLabel}</p>
        </div>
      ) : (
        <ul className="admin-bar-chart">
          {items.map((item) => (
            <li key={item.label} className="admin-bar-chart__row">
              <span className="admin-bar-chart__label">{item.label}</span>
              <span className="admin-bar-chart__track" aria-hidden>
                <span
                  className="admin-bar-chart__fill"
                  style={{ width: `${Math.round((item.value / max) * 100)}%` }}
                />
              </span>
              <span className="admin-bar-chart__value">{item.value}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}