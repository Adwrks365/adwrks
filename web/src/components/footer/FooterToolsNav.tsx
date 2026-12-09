"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { liveToolsForHub } from "@/lib/tools/catalog";
import { toolsHubPath } from "@/lib/tools/catalog";

function ToolsChevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`site-footer-tools-chevron ${open ? "is-open" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
        clipRule="evenodd"
      />
    </svg>
  );
}

type Props = { locale: Locale };

export function FooterToolsNav({ locale }: Props) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const hub = toolsHubPath(locale);
  const heading =
    locale === "en" ? "Business Tools & Calculators" : "כלי בדיקה ומחשבונים";
  const toggleLabel =
    locale === "en"
      ? open
        ? "Hide tools list"
        : "Show all tools"
      : open
        ? "סגור רשימת כלים"
        : "הצג את כל הכלים";
  const tools = liveToolsForHub(locale);

  return (
    <nav className="site-footer-tools" aria-label={heading}>
      <h3 className="site-footer-subheading">{heading}</h3>
      <div className="site-footer-tools-row">
        <Link href={hub} className="site-footer-tools-hub" prefetch={false}>
          {heading}
        </Link>
        <button
          type="button"
          className="site-footer-tools-toggle"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={toggleLabel}
          onClick={() => setOpen((v) => !v)}
        >
          <ToolsChevron open={open} />
        </button>
      </div>
      <ul
        id={listId}
        className={`site-footer-links site-footer-tools-list ${open ? "is-open" : ""}`.trim()}
        inert={!open}
      >
        {tools.map((tool) => (
          <li key={tool.id}>
            <Link href={tool.href(locale)} prefetch={false}>
              {tool.labels[locale].title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}