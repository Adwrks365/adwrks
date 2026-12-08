import Link from "next/link";
import { RoiCalculator } from "@/components/calculators/RoiCalculator";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import {
  ToolAudienceSection,
  ToolCalloutSection,
  ToolHowItWorksSection,
  ToolPageCtaBand,
  toolContactHref,
} from "@/components/pages/ToolMarketingSections";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import type { RoiToolView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

export function RoiCalculatorToolPage({ view }: { view: RoiToolView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <article className="sp-page structured-page site-check-page tool-page tool-page--roi" dir={dir}>
      <section className="site-check-hero-band tool-page-hero" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <div className="site-check-workspace">
            <ToolBreadcrumbs items={toolBreadcrumbs(path, locale, copy.title)} dir={dir} />
            <div className="site-check-hero-copy">
              <h1 className="site-check-title">{copy.title}</h1>
              <p className="site-check-lead">{copy.intro}</p>
            </div>
            <div className="site-check-panel tools-tool-panel tools-tool-panel--calc">
              <RoiCalculator locale={locale} embedded />
            </div>
          </div>
        </Container>
      </section>

      <div className="site-check-marketing-flow">
        <ToolAudienceSection title={copy.audienceTitle} items={copy.audienceItems} />

        <ToolHowItWorksSection title={copy.howTitle} steps={copy.howStepCards} />

        <ToolCalloutSection title={copy.resultsTitle} body={copy.resultsBody} tone="sky" />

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
          </p>
          <p className="tools-page-note tools-page-note--center">{copy.roasNote}</p>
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