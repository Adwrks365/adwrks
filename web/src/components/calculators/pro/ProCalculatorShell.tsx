"use client";

import type { Locale } from "@/i18n/routing";
import type { ReactNode } from "react";

type Props = {
  locale: Locale;
  form: ReactNode;
  results: ReactNode;
  beforeForm?: ReactNode;
  footer?: ReactNode;
};

export function ProCalculatorShell({ locale, beforeForm, form, results, footer }: Props) {
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <div className="pro-calc" dir={dir}>
      {beforeForm ? <div className="pro-calc-before">{beforeForm}</div> : null}
      <div className={`pro-calc-layout pro-calc-layout--split pro-calc-layout--${dir}`}>
        <div className="pro-calc-form-panel">{form}</div>
        <aside className="pro-calc-results-panel" aria-live="polite">
          {results}
        </aside>
      </div>
      {footer ? <div className="pro-calc-footer">{footer}</div> : null}
    </div>
  );
}