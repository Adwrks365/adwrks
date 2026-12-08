import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { ToolPageCtaBand } from "@/components/pages/ToolMarketingSections";
import { ToolsHubCatalog, type HubFilterOption } from "@/components/pages/ToolsHubCatalog";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import {
  SiteCheckIconChart,
  SiteCheckIconGlobe,
  SiteCheckIconLayout,
  SiteCheckIconSpark,
} from "@/components/tools/SiteCheckIcons";
import type { Locale } from "@/i18n/routing";
import { liveToolsForHub, liveToolsNavGroups, type ToolCategoryId } from "@/lib/tools/catalog";
import { getToolsHeroPerks, getToolsWhyUse } from "@/lib/tools/hub-marketing";
import type { ToolsHubView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

const WHY_ICONS = [SiteCheckIconSpark, SiteCheckIconLayout, SiteCheckIconChart] as const;

const PERK_ICONS = [SiteCheckIconSpark, SiteCheckIconGlobe, SiteCheckIconChart] as const;

function buildFilters(locale: Locale): HubFilterOption[] {
  const allLabel = locale === "en" ? "All tools" : "כל הכלים";
  const groups = liveToolsNavGroups(locale);
  return [
    { id: "all", label: allLabel },
    ...groups.map((g) => ({ id: g.id as ToolCategoryId, label: g.label })),
  ];
}

export function ToolsHubPage({ view }: { view: ToolsHubView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";
  const crumbs = toolBreadcrumbs(path, locale, copy.title).slice(0, 2);
  const tools = liveToolsForHub(locale).map((tool) => ({
    id: tool.id,
    category: tool.category,
    href: tool.href(locale),
    title: tool.labels[locale].title,
    short: tool.labels[locale].short,
    icon: tool.icon,
  }));
  const filters = buildFilters(locale);
  const perks = getToolsHeroPerks(locale);
  const whyUse = getToolsWhyUse(locale);

  const whyCards = whyUse.cards.map((card, i) => {
    const Icon = WHY_ICONS[i] ?? SiteCheckIconSpark;
    return (
      <li key={card.title} className="tools-hub-benefit-card">
        <span className="tools-hub-benefit-icon-well" aria-hidden="true">
          <Icon className="site-check-marketing-card-icon-svg" />
        </span>
        <h3 className="tools-hub-benefit-title">{card.title}</h3>
        <p className="tools-hub-benefit-text">{card.text}</p>
      </li>
    );
  });

  return (
    <article className="sp-page structured-page site-check-page tools-hub-page tools-hub-page--catalog" dir={dir}>
      <section className="site-check-hero-band tools-hub-hero-band" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <div className="tools-hub-hero-inner">
            <ToolBreadcrumbs items={crumbs} dir={dir} />
            <h1 className="site-check-title tools-hub-hero-title">{copy.title}</h1>
            <p className="site-check-lead tools-hub-hero-lead">{copy.intro}</p>
            <ul className="tools-hub-hero-perks">
              {perks.map((perk, i) => {
                const Icon = PERK_ICONS[i] ?? SiteCheckIconSpark;
                return (
                  <li key={perk} className="tools-hub-hero-perk">
                    <span className="tools-hub-hero-perk-icon" aria-hidden="true">
                      <Icon className="site-check-marketing-card-icon-svg" />
                    </span>
                    <span>{perk}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </section>

      <Section tone="white" className="tools-hub-catalog-section site-check-marketing-section site-check-marketing-section--compact">
        <Container>
          <ToolsHubCatalog locale={locale} tools={tools} filters={filters} />
        </Container>
      </Section>

      <Section
        tone="muted"
        title={whyUse.title}
        subtitle={whyUse.subtitle}
        align="center"
        className="tools-hub-benefits-section site-check-marketing-section site-check-marketing-section--compact"
      >
        <ul className="tools-hub-benefits-grid">{whyCards}</ul>
      </Section>

      <ToolPageCtaBand
        className="tools-hub-footer-cta"
        title={copy.ctaTitle}
        body={copy.ctaBody}
        primaryLabel={copy.ctaButton}
        primaryHref={copy.ctaHref}
        secondaryLabel={locale === "en" ? "Full visibility check" : "בדיקת נראות מלאה"}
        secondaryHref={locale === "en" ? "/en/website-check/" : "/בדיקת-אתר/"}
      />
    </article>
  );
}