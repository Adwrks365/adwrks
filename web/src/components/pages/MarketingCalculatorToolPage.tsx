import "@/styles/pro-calculator.css";
import Link from "next/link";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { Wave1ToolClosingCta } from "@/components/pages/Wave1ToolClosingCta";
import {
  ToolAudienceSection,
  ToolCalloutSection,
  ToolHowItWorksSection,
  toolContactHref,
} from "@/components/pages/ToolMarketingSections";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import type { Locale } from "@/i18n/routing";
import type { MarketingToolCopy } from "@/lib/tools/marketing-tool-copy";
import { toolBreadcrumbs } from "@/lib/tools/schema";

type Props = {
  path: string;
  locale: Locale;
  copy: MarketingToolCopy;
  pageClassName: string;
  calculator: React.ReactNode;
};

export function MarketingCalculatorToolPage({ path, locale, copy, pageClassName, calculator }: Props) {
  const dir = locale === "en" ? "ltr" : "rtl";

  const closingEyebrow = locale === "en" ? "Next step" : "השלב הבא";
  const closingMicro =
    locale === "en"
      ? "Short call · No obligation · ADWRKS digital marketing since 2018"
      : "שיחה קצרה ללא התחייבות · בעברית · סוכנות שיווק דיגיטלי מאז 2018";

  return (
    <article
      className={`sp-page structured-page site-check-page tool-page tool-page--pro-calculator ${pageClassName}`}
      dir={dir}
    >
      <section className="site-check-hero-band tool-page-hero" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <div className="site-check-workspace">
            <ToolBreadcrumbs items={toolBreadcrumbs(path, locale, copy.title)} dir={dir} />
            <div className="site-check-hero-copy">
              <h1 className="site-check-title">{copy.title}</h1>
              <p className="site-check-lead">{copy.intro}</p>
            </div>
            <div className="site-check-panel site-check-panel--pro tools-tool-panel tools-tool-panel--calc">
              {calculator}
            </div>
          </div>
        </Container>
      </section>

      <div className="site-check-marketing-flow">
        <ToolAudienceSection title={copy.audienceTitle} items={copy.audienceItems} />
        <ToolHowItWorksSection title={copy.howTitle} steps={copy.howStepCards} />
        <ToolCalloutSection title={copy.formulaTitle} body={copy.formulaBody} tone="sky" />
        <ToolCalloutSection title={copy.exampleTitle} body={copy.exampleBody} tone="muted" />

        <Section tone="muted" title={copy.limitsTitle} narrow align="center" className="site-check-marketing-section">
          <ul className="tools-limits-list">
            {copy.limits.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Section>

        <Section tone="white" title={copy.relatedTitle} narrow align="center" className="site-check-marketing-section">
          <ul className="tools-related-links tools-related-links--center tools-related-links--list">
            {copy.relatedLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section tone="white" title={copy.faqTitle} align="center" narrow className="site-check-faq-section">
          <ServiceFaq
            items={copy.faq.map((item) => ({ q: item.question, a: item.answer }))}
            className="site-check-faq"
          />
        </Section>

        <Wave1ToolClosingCta
          eyebrow={closingEyebrow}
          title={copy.ctaTitle}
          body={copy.ctaBody}
          primaryLabel={copy.ctaButton}
          primaryHref={copy.ctaHref}
          secondaryLabel={locale === "en" ? "Contact ADWRKS" : "ייעוץ עם ADWRKS"}
          secondaryHref={toolContactHref(locale)}
          micro={closingMicro}
        />
      </div>
    </article>
  );
}