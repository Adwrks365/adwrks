import Link from "next/link";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import {
  ToolBenefitCardsSection,
  ToolCalloutSection,
  ToolHowItWorksSection,
  ToolPageCtaBand,
  toolContactHref,
} from "@/components/pages/ToolMarketingSections";
import { PageSpeedInsightsTool } from "@/components/tools/PageSpeedInsightsTool";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import type { PageSpeedToolView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";
export function PageSpeedToolPage({ view }: { view: PageSpeedToolView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <article className="sp-page structured-page site-check-page tool-page tool-page--pagespeed" dir={dir}>
      <section className="site-check-hero-band tool-page-hero" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <div className="site-check-workspace">
            <ToolBreadcrumbs items={toolBreadcrumbs(path, locale, copy.title)} dir={dir} />
            <div className="site-check-hero-copy">
              <h1 className="site-check-title">{copy.title}</h1>
              <p className="site-check-lead">{copy.intro}</p>
            </div>
            <div className="site-check-panel tools-tool-panel">
              <PageSpeedInsightsTool locale={locale} embedded />
            </div>
          </div>
        </Container>
      </section>

      <div className="site-check-marketing-flow">
        <ToolHowItWorksSection title={copy.howTitle} steps={copy.howStepCards} />

        <ToolBenefitCardsSection title={copy.whatYouGetTitle} items={copy.whatYouGet} />

        <ToolCalloutSection title={copy.resultsTitle} body={copy.resultsBody} tone="sky" />

        <ToolCalloutSection title={copy.scoreGuidanceTitle} body={copy.scoreGuidanceBody} tone="muted" />

        <Section tone="muted" title={copy.limitsTitle} narrow align="center" className="site-check-marketing-section">
          <ul className="tools-limits-list">
            {copy.limits.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="tools-related-links tools-related-links--center">
            <Link href={copy.articleHref} prefetch={false}>
              {copy.articleLinkLabel}
            </Link>
            {" · "}
            <Link href={copy.visibilityHref} prefetch={false}>
              {copy.visibilityLinkLabel}
            </Link>
          </p>
        </Section>

        <Section tone="white" title={copy.faqTitle} align="center" narrow className="site-check-faq-section">
          <ServiceFaq
            items={copy.faq.map((item) => ({ q: item.question, a: item.answer }))}
            className="site-check-faq"
          />
        </Section>

        <ToolPageCtaBand
          title={copy.ctaTitle}
          body={copy.ctaBody}
          primaryLabel={copy.ctaButton}
          primaryHref={copy.ctaHref}
          secondaryLabel={locale === "en" ? "Contact ADWRKS" : "ייעוץ עם ADWRKS"}
          secondaryHref={toolContactHref(locale)}
        />
      </div>
    </article>
  );
}