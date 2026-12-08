import Link from "next/link";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { ToolPageCtaBand } from "@/components/pages/ToolMarketingSections";
import { PublicToolIcon, ToolCategoryIcon } from "@/components/tools/PublicToolIcon";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { Locale } from "@/i18n/routing";
import { liveToolsForHub, liveToolsNavGroups, type PublicToolDefinition } from "@/lib/tools/catalog";
import {
  getCategoryHubCopy,
  getToolHubCardCopy,
  getToolsHeroExtras,
  getToolsWhyUse,
} from "@/lib/tools/hub-marketing";
import type { ToolsHubView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";
import {
  SiteCheckIconChart,
  SiteCheckIconLayout,
  SiteCheckIconSpark,
} from "@/components/tools/SiteCheckIcons";

const WHY_ICONS = [SiteCheckIconSpark, SiteCheckIconLayout, SiteCheckIconChart] as const;

function HubToolCard({ tool, locale }: { tool: PublicToolDefinition; locale: Locale }) {
  const detail = getToolHubCardCopy(tool.id, locale);
  const href = tool.href(locale);

  return (
    <li>
      <Link href={href} className="tools-hub-tool-card" prefetch={false}>
        <div className="tools-hub-tool-card-top">
          <span className="site-check-marketing-icon-well site-check-marketing-icon-well--sm">
            <PublicToolIcon tool={tool} />
          </span>
          <h3 className="tools-hub-tool-card-title">{tool.labels[locale].title}</h3>
        </div>
        <p className="tools-hub-tool-card-desc">
          {detail?.description ?? tool.labels[locale].short}
        </p>
        {detail?.bullets?.length ? (
          <ul className="tools-hub-tool-card-bullets">
            {detail.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        ) : null}
        <span className="tools-hub-tool-card-cta">{detail?.cta ?? (locale === "en" ? "Open tool" : "לכלי")}</span>
      </Link>
    </li>
  );
}

export function ToolsHubPage({ view }: { view: ToolsHubView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";
  const groups = liveToolsNavGroups(locale);
  const crumbs = toolBreadcrumbs(path, locale, copy.title).slice(0, 2);
  const hero = getToolsHeroExtras(locale);
  const whyUse = getToolsWhyUse(locale);
  const whyCards = whyUse.cards.map((card, i) => {
    const Icon = WHY_ICONS[i] ?? SiteCheckIconSpark;
    return (
      <li key={card.title} className="site-check-marketing-card site-check-marketing-card--feature">
        <span className="site-check-marketing-icon-well site-check-marketing-icon-well--sm">
          <Icon className="site-check-marketing-card-icon-svg" />
        </span>
        <h3 className="site-check-marketing-card-title">{card.title}</h3>
        <p className="site-check-marketing-card-text">{card.text}</p>
      </li>
    );
  });

  return (
    <article className="sp-page structured-page site-check-page tools-hub-page" dir={dir}>
      <section className="site-check-hero-band" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <div className="site-check-hero-copy site-check-workspace">
            <ToolBreadcrumbs items={crumbs} dir={dir} />
            <h1 className="site-check-title">{copy.title}</h1>
            <p className="site-check-lead">{copy.intro}</p>
            <p className="tools-hub-hero-subtitle">{hero.subtitle}</p>
            <ul className="site-check-hero-trust tools-hub-hero-trust">
              {hero.trust.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="tools-hub-note tools-hub-note--hero">{copy.articleNote}</p>
          </div>
        </Container>
      </section>

      <div className="site-check-marketing-flow">
        {groups.map((group) => {
          const tools = liveToolsForHub(locale).filter((t) => t.category === group.id);
          if (tools.length === 0) return null;
          const cat = getCategoryHubCopy(group.id, locale);
          return (
            <Section
              key={group.id}
              tone="white"
              align="center"
              className="site-check-marketing-section tools-hub-category-section"
            >
              <div className="tools-hub-category-head">
                <span className="site-check-marketing-icon-well">
                  <ToolCategoryIcon category={group.id} />
                </span>
                <h2 className="section-title tools-hub-category-title">{group.label}</h2>
                <p className="section-subtitle tools-hub-category-intro">{cat.intro}</p>
              </div>
              <ul className="tools-hub-tool-grid">
                {tools.map((tool) => (
                  <HubToolCard key={tool.id} tool={tool} locale={locale} />
                ))}
              </ul>
            </Section>
          );
        })}

        <Section
          tone="muted"
          title={whyUse.title}
          subtitle={whyUse.subtitle}
          align="center"
          className="site-check-marketing-section"
        >
          <ul className="site-check-marketing-grid site-check-marketing-grid--features tools-benefit-grid--compact">
            {whyCards}
          </ul>
        </Section>

        <ToolPageCtaBand
          title={copy.ctaTitle}
          body={copy.ctaBody}
          primaryLabel={copy.ctaButton}
          primaryHref={copy.ctaHref}
          secondaryLabel={locale === "en" ? "All visibility tools" : "בדיקת נראות מלאה"}
          secondaryHref={locale === "en" ? "/en/website-check/" : "/בדיקת-אתר/"}
        />
      </div>
    </article>
  );
}