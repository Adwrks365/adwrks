"use client";

import Link from "next/link";
import { useState } from "react";
import { PublicToolIcon } from "@/components/tools/PublicToolIcon";
import type { Locale } from "@/i18n/routing";
import type { PublicToolDefinition, ToolCategoryId } from "@/lib/tools/catalog";
import { getCategoryLabel, getToolHubCardCopy } from "@/lib/tools/hub-marketing";

export type HubFilterOption = {
  id: "all" | ToolCategoryId;
  label: string;
};

export type ToolsHubCatalogItem = {
  id: string;
  category: ToolCategoryId;
  href: string;
  title: string;
  short: string;
  icon: PublicToolDefinition["icon"];
};

type ToolsHubCatalogProps = {
  locale: Locale;
  tools: ToolsHubCatalogItem[];
  filters: HubFilterOption[];
  catalogTitle: string;
  catalogIntro: string;
};

export function ToolsHubCatalog({ locale, tools, filters, catalogTitle, catalogIntro }: ToolsHubCatalogProps) {
  const [active, setActive] = useState<"all" | ToolCategoryId>("all");

  return (
    <div className="tools-hub-catalog">
      <header className="tools-hub-catalog-header text-center">
        <h2 className="section-title tools-hub-catalog-title">{catalogTitle}</h2>
        <p className="section-subtitle tools-hub-catalog-intro">{catalogIntro}</p>
      </header>
      <div className="tools-hub-filters" role="tablist" aria-label={locale === "en" ? "Filter tools" : "סינון כלים"}>
        {filters.map((filter) => {
          const selected = active === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`tools-hub-filter-chip${selected ? " is-active" : ""}`}
              onClick={() => setActive(filter.id)}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <ul className="tools-hub-catalog-grid">
        {tools.map((tool) => {
          const visible = active === "all" || tool.category === active;
          const detail = getToolHubCardCopy(tool.id, locale);
          const categoryLabel = getCategoryLabel(tool.category, locale);

          return (
            <li
              key={tool.id}
              className={`tools-hub-catalog-item${visible ? "" : " tools-hub-catalog-item--hidden"}`}
              data-category={tool.category}
              hidden={!visible}
            >
              <article className="tools-hub-product-card">
                <div className="tools-hub-product-card-main">
                  <span className="tools-hub-product-icon-well" aria-hidden="true">
                    <PublicToolIcon tool={tool} className="tools-hub-product-icon" />
                  </span>
                  <p className="tools-hub-product-category">{categoryLabel}</p>
                  <h2 className="tools-hub-product-title">{tool.title}</h2>
                  <p className="tools-hub-product-desc">{detail?.description ?? tool.short}</p>
                  {detail?.bullets?.length ? (
                    <ul className="tools-hub-product-bullets">
                      {detail.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <Link href={tool.href} className="btn btn-primary tools-hub-product-cta" prefetch={false}>
                  {detail?.cta ?? (locale === "en" ? "Open tool" : "לכלי")}
                </Link>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}