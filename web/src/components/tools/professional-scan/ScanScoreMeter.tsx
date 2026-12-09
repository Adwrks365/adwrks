"use client";

import type { CSSProperties } from "react";
import type { Locale } from "@/i18n/routing";

export function ScanScoreMeter({
  locale,
  score,
  max = 100,
}: {
  locale: Locale;
  score: number | null;
  max?: number;
}) {
  const value = score ?? 0;
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const label =
    locale === "he" ? "ציון מוכנות בסיסית לקבלת פניות" : "Basic lead-readiness score";

  return (
    <div className="pro-scan-score-meter" role="img" aria-label={`${label}: ${value}/${max}`}>
      <div
        className="pro-scan-score-meter__ring"
        style={{ "--score-pct": `${pct}%` } as CSSProperties}
      >
        <div className="pro-scan-score-meter__inner">
          <span className="pro-scan-score-meter__value">
            {value}
            <small>/{max}</small>
          </span>
        </div>
      </div>
      <p className="pro-scan-score-meter__label">{label}</p>
    </div>
  );
}