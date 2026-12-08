import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { ToolPageCtaBand } from "@/components/pages/ToolMarketingSections";
import { ToolsHubCatalog, type HubFilterOption } from "@/components/pages/ToolsHubCatalog";
import {
  ToolsHubFaqSection,
  ToolsHubHelpSection,
  ToolsHubSeoSection,
  ToolsHubWhySection,
} from "@/components/pages/ToolsHubContentSections";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import {
  SiteCheckIconChart,
  SiteCheckIconGlobe,
  SiteCheckIconSpark,
  SiteCheckIconTarget,
} from "@/components/tools/SiteCheckIcons";
import type { Locale } from "@/i18n/routing";
import { getToolsHubPageContent } from "@/lib/tools/hub-content";
import { liveToolsForHub, liveToolsNavGroups, type ToolCategoryId } from "@/lib/tools/catalog";
import type { ToolsHubView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

const PERK_ICONS = [SiteCheckIconSpark, SiteCheckIconGlobe, SiteCheckIconChart, SiteCheckIconTarget] as const;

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
  const liveTools = liveToolsForHub(locale);
  const tools = liveTools.map((tool) => ({
    id: tool.id,
    category: tool.category,
    href: tool.href(locale),
    title: tool.labels[locale].title,
    short: tool.labels[locale].short,
    icon: tool.icon,
  }));
  const filters = buildFilters(locale);
  const page = getToolsHubPageContent(locale);
  const liveCount = liveTools.length;

  return (
    <article className="sp-page structured-page site-check-page tools-hub-page tools-hub-page--catalog" dir={dir}>
      <section className="site-check-hero-band tools-hub-hero-band tools-hub-hero-band--rich" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <div className="tools-hub-hero-fade" aria-hidden="true" />
        <Container className="site-check-container">
          <div className="tools-hub-hero-inner">
            <ToolBreadcrumbs items={crumbs} dir={dir} />
            <p className="tools-hub-live-badge" role="status">
              {page.liveToolsBadge(liveCount)}
            </p>
            <h1 className="site-check-title tools-hub-hero-title">{copy.title}</h1>
            <p className="site-check-lead tools-hub-hero-lead">{copy.intro}</p>
            <ul className="tools-hub-hero-perks tools-hub-hero-perks--four">
              {page.heroPerks.map((perk, i) => {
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

      <div className="site-check-marketing-flow tools-hub-flow">
        <Section tone="gradient" className="tools-hub-section tools-hub-catalog-wrap">
          <Container>
            <ToolsHubCatalog
              locale={locale}
              tools={tools}
              filters={filters}
              catalogTitle={page.catalogTitle}
              catalogIntro={page.catalogIntro}
            />
          </Container>
        </Section>

        <ToolsHubHelpSection content={page} />
        <ToolsHubSeoSection content={page} />
        <ToolsHubWhySection content={page} />
        <ToolsHubFaqSection content={page} />

        <ToolPageCtaBand
          className="tools-hub-footer-cta"
          title={page.ctaTitle}
          body={page.ctaBody}
          primaryLabel={page.ctaPrimaryLabel}
          primaryHref={page.ctaPrimaryHref}
          secondaryLabel={page.ctaSecondaryLabel}
          secondaryHref={page.ctaSecondaryHref}
        />
      </div>
    </article>
  );
}