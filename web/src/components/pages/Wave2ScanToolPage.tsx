import Link from "next/link";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import {
  ToolBenefitCardsSection,
  ToolCalloutSection,
  ToolHowItWorksSection,
} from "@/components/pages/ToolMarketingSections";
import { ToolsHubClosingCta } from "@/components/pages/ToolsHubClosingCta";
import { LeadReadinessTool } from "@/components/tools/LeadReadinessTool";
import { TrackingTagsTool } from "@/components/tools/TrackingTagsTool";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import type { Wave2ScanToolView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

import "@/styles/wave2-scan-tool.css";

export function Wave2ScanToolPage({ view }: { view: Wave2ScanToolView }) {
  const { locale, copy, path, kind } = view;
  const dir = locale === "en" ? "ltr" : "rtl";
  const pageClass = kind === "tracking_tags" ? "tool-page--tracking-tags" : "tool-page--lead-readiness";

  return (
    <article
      className={`sp-page structured-page site-check-page tool-page wave2-scan-tool-page ${pageClass}`}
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
            <div className="site-check-panel tools-tool-panel tools-tool-panel--wave2-scan">
              {kind === "tracking_tags" ? (
                <TrackingTagsTool locale={locale} />
              ) : (
                <LeadReadinessTool locale={locale} />
              )}
            </div>
          </div>
        </Container>
      </section>

      <div className="site-check-marketing-flow">
        <ToolHowItWorksSection title={copy.howTitle} steps={copy.howStepCards} />
        <ToolBenefitCardsSection title={copy.whatYouGetTitle} items={copy.whatYouGet} />
        <ToolBenefitCardsSection title={copy.benefitsTitle} items={copy.benefits} />
        <ToolCalloutSection title={copy.resultsTitle} body={copy.resultsBody} tone="sky" />
        <Section tone="muted" title={copy.limitsTitle} align="center" className="site-check-marketing-section">
          <ul className="tools-limits-list">
            {copy.limits.map((line) => (
              <li key={line}>{line}</li>
            ))}
            {copy.limitsTechnical?.length ? (
              <li className="tools-limits-list__technical">
                {copy.limitsTechnical.join(" · ")}
              </li>
            ) : null}
          </ul>
          <p className="tools-related-links tools-related-links--center">
            {copy.relatedLinks.map((link, i) => (
              <span key={link.href}>
                {i > 0 ? " · " : null}
                <Link href={link.href} prefetch={false}>
                  {link.label}
                </Link>
              </span>
            ))}
          </p>
        </Section>
        <Section tone="white" title={copy.faqTitle} align="center" narrow className="site-check-faq-section">
          <ServiceFaq
            items={copy.faq.map((item) => ({ q: item.question, a: item.answer }))}
            className="site-check-faq"
          />
        </Section>
        <ToolsHubClosingCta
          content={{
            ctaEyebrow: copy.ctaEyebrow,
            ctaTitle: copy.ctaTitle,
            ctaBody: copy.ctaBody,
            ctaMicroCopy: copy.ctaMicro ?? "",
            ctaPrimaryLabel: copy.ctaPrimary,
            ctaPrimaryHref: copy.ctaPrimaryHref,
            ctaSecondaryLabel: copy.ctaSecondary,
            ctaSecondaryHref: copy.ctaSecondaryHref,
          }}
        />
      </div>
    </article>
  );
}