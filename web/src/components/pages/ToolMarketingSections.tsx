import Link from "next/link";
import { Section } from "@/components/ui/Section";
import type { Locale } from "@/i18n/routing";
import { SiteCheckIconChart, SiteCheckIconSpark } from "@/components/tools/SiteCheckIcons";

function ToolStepIconClock({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

type Step = { title: string; text: string };

export function ToolHowItWorksSection({ title, steps }: { title: string; steps: readonly Step[] }) {
  const icons = [SiteCheckIconSpark, SiteCheckIconChart, ToolStepIconClock] as const;

  return (
    <Section tone="muted" title={title} align="center" className="site-check-marketing-section">
      <ol className="site-check-marketing-steps site-check-marketing-steps--flow">
        {steps.map((step, i) => {
          const Icon = icons[i] ?? SiteCheckIconSpark;
          return (
            <li key={`${step.title}-${i}`} className="site-check-marketing-step">
              <div className="site-check-marketing-step-top">
                <span className="site-check-marketing-step-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="site-check-marketing-step-icon-well">
                  <Icon className="site-check-marketing-step-icon" />
                </span>
              </div>
              <h3 className="site-check-marketing-step-title">{step.title}</h3>
              <p className="site-check-marketing-step-text">{step.text}</p>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

export function ToolBenefitCardsSection({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: { title: string; text: string }[];
}) {
  return (
    <Section
      tone="white"
      title={title}
      subtitle={subtitle}
      align="center"
      className="site-check-marketing-section"
    >
      <ul className="site-check-marketing-grid site-check-marketing-grid--features tools-benefit-grid--compact">
        {items.map((item) => (
          <li key={item.title} className="site-check-marketing-card site-check-marketing-card--feature">
            <h3 className="site-check-marketing-card-title">{item.title}</h3>
            <p className="site-check-marketing-card-text">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ToolCalloutSection({
  title,
  body,
  tone = "sky",
}: {
  title: string;
  body: string;
  tone?: "white" | "muted" | "sky";
}) {
  return (
    <Section tone={tone} align="center" narrow className="site-check-marketing-section">
      <aside className="site-check-marketing-callout tools-page-callout">
        <h2 className="site-check-marketing-callout-title">{title}</h2>
        <p className="site-check-marketing-callout-text">{body}</p>
      </aside>
    </Section>
  );
}

export function ToolAudienceSection({
  title,
  intro,
  items,
}: {
  title: string;
  intro?: string;
  items: string[];
}) {
  return (
    <Section
      tone="white"
      title={title}
      subtitle={intro}
      align="center"
      className="site-check-marketing-section"
    >
      <ul className="site-check-marketing-audience site-check-marketing-audience--cards">
        {items.map((item) => (
          <li key={item} className="site-check-marketing-audience-card">
            <p className="site-check-marketing-audience-text">{item}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function ToolPageCtaBand({
  title,
  body,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  className = "",
}: {
  title: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  className?: string;
}) {
  return (
    <Section
      tone="dark"
      className={`site-check-marketing-cta site-check-marketing-cta--prominent ${className}`.trim()}
    >
      <div className="site-check-marketing-cta-inner">
        <h2 className="site-check-marketing-cta-title">{title}</h2>
        <p className="site-check-marketing-cta-body">{body}</p>
        <div className="site-check-marketing-cta-actions">
          <Link
            href={primaryHref}
            className="btn btn-primary btn-lg site-check-cta-btn site-check-cta-btn--primary"
            prefetch={false}
          >
            {primaryLabel}
          </Link>
          {secondaryLabel && secondaryHref ? (
            <Link
              href={secondaryHref}
              className="btn btn-lg site-check-cta-btn site-check-cta-btn--secondary"
              prefetch={false}
            >
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </Section>
  );
}

export function toolContactHref(locale: Locale): string {
  return locale === "en" ? "/en/contact-us/" : "/contact-us/";
}