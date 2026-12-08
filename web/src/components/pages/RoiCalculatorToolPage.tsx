import Link from "next/link";
import { RoiCalculator } from "@/components/calculators/RoiCalculator";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import { Button } from "@/components/ui/Button";
import type { RoiToolView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

export function RoiCalculatorToolPage({ view }: { view: RoiToolView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";

  return (
    <article className="sp-page structured-page tool-page tool-page--roi" dir={dir}>
      <Section tone="white" className="tool-page-hero tool-page-hero--calc">
        <Container narrow>
          <ToolBreadcrumbs items={toolBreadcrumbs(path, locale, copy.title)} dir={dir} />
          <h1 className="tools-page-h1">{copy.title}</h1>
          <p className="tools-page-intro">{copy.intro}</p>
          <RoiCalculator locale={locale} />
        </Container>
      </Section>

      <Section tone="muted" title={copy.howTitle} narrow align="start">
        <ol className="tools-steps">
          {copy.howSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Section>

      <Section tone="white" title={copy.limitsTitle} narrow align="start">
        <ul className="tools-bullets">
          {copy.limits.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      <Section tone="muted" title={copy.resultsTitle} narrow align="start">
        <p>{copy.resultsBody}</p>
        <p className="tools-related-links">
          <Link href={copy.articleHref} prefetch={false}>
            {copy.articleLinkLabel}
          </Link>
        </p>
        <p className="tools-page-note">{copy.roasNote}</p>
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