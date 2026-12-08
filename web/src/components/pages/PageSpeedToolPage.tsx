import Link from "next/link";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { PageSpeedInsightsTool } from "@/components/tools/PageSpeedInsightsTool";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import { Button } from "@/components/ui/Button";
import type { PageSpeedToolView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

export function PageSpeedToolPage({ view }: { view: PageSpeedToolView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <article className="sp-page structured-page tool-page tool-page--pagespeed" dir={dir}>
      <section className="site-check-hero-band tool-page-hero" aria-label={copy.title}>
        <div className="site-check-hero-bg" aria-hidden="true" />
        <Container className="site-check-container">
          <ToolBreadcrumbs items={toolBreadcrumbs(path, locale, copy.title)} dir={dir} />
          <h1 className="site-check-title tools-page-h1">{copy.title}</h1>
          <p className="tools-page-intro">{copy.intro}</p>
          <PageSpeedInsightsTool locale={locale} />
        </Container>
      </section>

      <Section tone="white" title={copy.howTitle} narrow align="start">
        <ol className="tools-steps">
          {copy.howSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Section>

      <Section tone="muted" title={copy.limitsTitle} narrow align="start">
        <ul className="tools-bullets">
          {copy.limits.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      <Section tone="white" title={copy.resultsTitle} narrow align="start">
        <p>{copy.resultsBody}</p>
        <p className="tools-related-links">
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

      <Section tone="muted" title={copy.ctaTitle} align="center" narrow>
        <p>{copy.ctaBody}</p>
        <Button href={copy.ctaHref} variant="secondary">
          {copy.ctaButton}
        </Button>
      </Section>
    </article>
  );
}