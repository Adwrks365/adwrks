"use client";

import { useId, useMemo, useState } from "react";
import { formatAdminDate } from "@/lib/admin/format-admin-datetime";
import { pickTrendChartXLabelIndices } from "@/lib/admin/admin-trend-chart-labels";
import { IconTrend } from "./AdminIcons";

type Point = { date: string; value: number };

type Props = {
  loading: boolean;
  trend: Point[];
  rangeLabel?: string | null;
};

const CHART_H = 200;
const PAD = { top: 12, right: 8, bottom: 28, left: 36 };

export function AdminTrendChart({ loading, trend, rangeLabel }: Props) {
  const gradientId = useId().replace(/:/g, "");
  const [hover, setHover] = useState<Point | null>(null);

  const { maxY, ticks, bars, innerW } = useMemo(() => {
    const maxVal = Math.max(0, ...trend.map((t) => t.value));
    const maxY = Math.max(1, maxVal);
    const steps = maxY <= 5 ? maxY : 5;
    const tickStep = Math.ceil(maxY / steps);
    const ticks: number[] = [];
    for (let v = 0; v <= maxY; v += tickStep) ticks.push(v);
    if (ticks[ticks.length - 1] !== maxY) ticks.push(maxY);

    const n = Math.max(trend.length, 1);
    const innerW = Math.max(240, n * 28);
    const plotH = CHART_H - PAD.top - PAD.bottom;
    const barSlot = innerW / n;
    const xLabelFlags = pickTrendChartXLabelIndices(trend.length, barSlot);
    const bars = trend.map((point, i) => {
      const h = point.value === 0 ? 0 : Math.max(4, Math.round((point.value / maxY) * plotH));
      const x = i * barSlot + barSlot * 0.2;
      const w = barSlot * 0.6;
      const y = PAD.top + (plotH - h);
      return { ...point, x, y, w, h, cx: x + w / 2, showLabel: xLabelFlags[i] ?? false };
    });
    return { maxY, ticks, bars, innerW };
  }, [trend]);

  const totalW = PAD.left + innerW + PAD.right;

  return (
    <section className="admin-chart admin-chart--trend">
      <h3 className="admin-h3 admin-h3--with-icon">
        <IconTrend className="admin-h3__icon" />
        מגמת פניות
      </h3>
      {rangeLabel ? <p className="admin-chart-range">{rangeLabel}</p> : null}
      {loading ? (
        <div className="admin-chart-empty-box">
          <p className="admin-chart-empty">טוען...</p>
        </div>
      ) : trend.length === 0 ? (
        <div className="admin-chart-empty-box">
          <p className="admin-chart-empty">אין פניות בטווח שנבחר.</p>
        </div>
      ) : (
        <div className="admin-trend-svg-wrap">
          {hover ? (
            <p className="admin-trend-tooltip" role="status">
              {formatAdminDate(hover.date)} · {hover.value} פניות
            </p>
          ) : (
            <p className="admin-trend-tooltip admin-trend-tooltip--hint">רחפו על עמודה לפרטים</p>
          )}
          <svg
            className="admin-trend-svg"
            viewBox={`0 0 ${totalW} ${CHART_H}`}
            preserveAspectRatio="xMidYMid meet"
            aria-label="גרף מגמת פניות לפי יום"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>
            {ticks.map((tick) => {
              const plotH = CHART_H - PAD.top - PAD.bottom;
              const y = PAD.top + plotH - (tick / maxY) * plotH;
              return (
                <g key={tick}>
                  <line
                    x1={PAD.left}
                    x2={PAD.left + innerW}
                    y1={y}
                    y2={y}
                    className="admin-trend-grid"
                  />
                  <text x={PAD.left - 6} y={y + 4} textAnchor="end" className="admin-trend-axis-y">
                    {tick}
                  </text>
                </g>
              );
            })}
            {bars.map((bar) => (
              <g key={bar.date}>
                <rect
                  x={PAD.left + bar.x}
                  y={bar.y}
                  width={bar.w}
                  height={bar.h}
                  rx={3}
                  fill={bar.value > 0 ? `url(#${gradientId})` : "#e2e8f0"}
                  className="admin-trend-bar"
                  onMouseEnter={() => setHover({ date: bar.date, value: bar.value })}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover({ date: bar.date, value: bar.value })}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  role="img"
                  aria-label={`${bar.date}: ${bar.value}`}
                />
                {bar.showLabel ? (
                  <text
                    x={PAD.left + bar.cx}
                    y={CHART_H - 6}
                    textAnchor="middle"
                    className="admin-trend-axis-x"
                  >
                    {bar.date.slice(8, 10)}/{bar.date.slice(5, 7)}
                  </text>
                ) : null}
              </g>
            ))}
          </svg>
        </div>
      )}
    </section>
  );
}