import Link from "next/link";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import { Section } from "@/components/ui/Section";
import {
  SiteCheckIconChart,
  SiteCheckIconGlobe,
  SiteCheckIconLayout,
  SiteCheckIconSearch,
  SiteCheckIconSpark,
  SiteCheckIconTarget,
} from "@/components/tools/SiteCheckIcons";
import type { ToolsHubPageContent } from "@/lib/tools/hub-content";

const HELP_ICONS = [SiteCheckIconSearch, SiteCheckIconChart, SiteCheckIconLayout, SiteCheckIconTarget] as const;

export function ToolsHubHelpSection({ content }: { content: ToolsHubPageContent }) {
  return (
    <Section tone="sky" title={content.helpTitle} align="center" className="tools-hub-section tools-hub-help-section">
      <ul className="site-check-marketing-grid site-check-marketing-grid--features tools-hub-help-grid">
        {content.helpCards.map((card, i) => {
          const Icon = HELP_ICONS[i] ?? SiteCheckIconSpark;
          return (
            <li key={card.title} className="site-check-marketing-card site-check-marketing-card--feature tools-hub-help-card">
              <span className="site-check-marketing-icon-well">
                <Icon className="site-check-marketing-card-icon-svg" />
              </span>
              <h3 className="site-check-marketing-card-title">{card.title}</h3>
              <p className="site-check-marketing-card-text">{card.text}</p>
              <Link href={card.serviceHref} className="site-check-inline-link tools-hub-help-link" prefetch={false}>
                {card.serviceLabel}
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function ToolsHubSeoSection({ content }: { content: ToolsHubPageContent }) {
  return (
    <Section tone="white" align="center" className="tools-hub-section tools-hub-seo-section" narrow={false}>
      <header className="tools-hub-seo-header section-header text-center mb-6 md:mb-8">
        <h2 className="section-title">{content.seoArticleTitle}</h2>
      </header>
      <div className="tools-hub-seo-body">
        {content.seoBlocks.map((block) => (
          <section key={block.heading} className="tools-hub-seo-block">
            <h3 className="tools-hub-seo-subtitle">{block.heading}</h3>
            {block.paragraphs.map((p) => (
              <p key={p.slice(0, 48)} className="tools-hub-seo-paragraph">
                {p}
              </p>
            ))}
          </section>
        ))}
        <aside className="site-check-marketing-callout tools-hub-seo-callout">
          <h3 className="site-check-marketing-callout-title">{content.seoCallout.title}</h3>
          <p className="site-check-marketing-callout-text">{content.seoCallout.text}</p>
        </aside>
      </div>
    </Section>
  );
}

export function ToolsHubWhySection({ content }: { content: ToolsHubPageContent }) {
  const icons = [SiteCheckIconSpark, SiteCheckIconGlobe, SiteCheckIconChart] as const;
  return (
    <Section
      tone="muted"
      title={content.whyTitle}
      subtitle={content.whySubtitle}
      align="center"
      className="tools-hub-section tools-hub-why-section"
    >
      <ul className="tools-hub-benefits-grid">
        {content.whyCards.map((card, i) => {
          const Icon = icons[i] ?? SiteCheckIconSpark;
          return (
            <li key={card.title} className="tools-hub-benefit-card">
              <span className="tools-hub-benefit-icon-well" aria-hidden="true">
                <Icon className="site-check-marketing-card-icon-svg" />
              </span>
              <h3 className="tools-hub-benefit-title">{card.title}</h3>
              <p className="tools-hub-benefit-text">{card.text}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export function ToolsHubFaqSection({ content }: { content: ToolsHubPageContent }) {
  return (
    <Section
      tone="white"
      title={content.faqTitle}
      align="center"
      narrow
      className="tools-hub-section tools-hub-faq-section site-check-faq-section"
    >
      <ServiceFaq items={content.faq.map((f) => ({ q: f.question, a: f.answer }))} className="site-check-faq" />
    </Section>
  );
}