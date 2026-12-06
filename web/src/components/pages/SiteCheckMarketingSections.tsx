import { Section } from "@/components/ui/Section";
import type { Locale } from "@/i18n/routing";
import {
  getSiteCheckMarketing,
  type SiteCheckFeatureCard,
} from "@/lib/pages/site-check/marketing-content";
import {
  SiteCheckIconContact,
  SiteCheckIconLayout,
  SiteCheckIconSearch,
  SiteCheckIconSpark,
} from "@/components/tools/SiteCheckIcons";

type Props = { locale: Locale };

function FeatureIcon({ card }: { card: SiteCheckFeatureCard }) {
  const className = "site-check-marketing-card-icon";
  switch (card.icon) {
    case "google":
    case "presence":
      return <SiteCheckIconSearch className={className} />;
    case "ai-overview":
    case "openai":
      return <SiteCheckIconSpark className={className} />;
    case "technical":
      return <SiteCheckIconLayout className={className} />;
    case "authority":
    case "recommend":
      return <SiteCheckIconContact className={className} />;
    default:
      return <SiteCheckIconSpark className={className} />;
  }
}

export function SiteCheckMarketingSections({ locale }: Props) {
  const m = getSiteCheckMarketing(locale);
  const en = locale === "en";

  return (
    <>
      <Section
        tone="white"
        title={m.includes.title}
        subtitle={m.includes.intro}
        align="start"
        className="site-check-marketing-section"
      >
        <ul className="site-check-marketing-grid">
          {m.includes.cards.map((card) => (
            <li key={card.title} className="site-check-marketing-card service-benefit-card">
              <div className="site-check-marketing-card-head">
                <FeatureIcon card={card} />
                <h3 className="site-check-marketing-card-title service-benefit-title">{card.title}</h3>
              </div>
              <p className="site-check-marketing-card-text service-benefit-text">{card.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="muted" title={m.howItWorks.title} align="start" className="site-check-marketing-section">
        <ol className="site-check-marketing-steps">
          {m.howItWorks.steps.map((step, i) => (
            <li key={step.title} className="site-check-marketing-step">
              <span className="site-check-marketing-step-num" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3 className="site-check-marketing-step-title">{step.title}</h3>
                <p className="site-check-marketing-step-text">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="white" title={m.demo.title} align="start" className="site-check-marketing-section">
        <p className="site-check-demo-flag" role="status">
          {m.demo.disclaimer}
        </p>
        <div className="site-check-marketing-demo site-check-panel" aria-hidden="true">
          <ul className="site-check-marketing-demo-lines">
            <li>{m.demo.organicLine}</li>
            <li>{m.demo.aiOverviewLine}</li>
            <li>{m.demo.openAiLine}</li>
            <li>{m.demo.presenceLine}</li>
            <li>{m.demo.healthLine}</li>
            <li className="site-check-marketing-demo-rec">{m.demo.recLine}</li>
          </ul>
        </div>
        <p className="site-check-marketing-demo-note">
          {en
            ? "The live tool above uses your real site and phrases — this box is static HTML for illustration."
            : "הכלי החי למעלה משתמש באתר ובביטויים שלכם — התיבה כאן היא HTML סטטי להמחשה."}
        </p>
      </Section>

      <Section tone="sky" title={m.googleVsAi.title} align="start" narrow className="site-check-marketing-section">
        <div className="site-check-marketing-prose">
          {m.googleVsAi.blocks.map((block) => (
            <div key={block.heading} className="site-check-marketing-prose-block">
              <h3>{block.heading}</h3>
              {block.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          ))}
        </div>
      </Section>

      <Section tone="white" title={m.audience.title} subtitle={m.audience.intro} align="start" narrow>
        <ul className="site-check-marketing-audience">
          {m.audience.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section tone="muted" title={m.improve.title} subtitle={m.improve.intro} align="start" className="site-check-marketing-section">
        <ul className="site-check-marketing-tips">
          {m.improve.tips.map((tip) => (
            <li key={tip.title} className="site-check-marketing-tip">
              <h3 className="site-check-marketing-tip-title">{tip.title}</h3>
              <p className="site-check-marketing-tip-text">
                {tip.text}{" "}
                {tip.link ? (
                  <a href={tip.link.href} className="site-check-inline-link">
                    {tip.link.label}
                  </a>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="gradient" className="site-check-marketing-cta">
        <div className="site-check-marketing-cta-inner">
          <h2 className="site-check-marketing-cta-title">{m.pageCta.title}</h2>
          <p className="site-check-marketing-cta-body">{m.pageCta.body}</p>
          <div className="site-check-marketing-cta-actions">
            <a href={m.pageCta.primaryHref} className="btn btn-primary">
              {m.pageCta.primaryLabel}
            </a>
            <a href={m.pageCta.secondaryHref} className="btn btn-secondary">
              {m.pageCta.secondaryLabel}
            </a>
          </div>
        </div>
      </Section>
    </>
  );
}