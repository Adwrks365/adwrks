import { Section } from "@/components/ui/Section";
import type { Locale } from "@/i18n/routing";
import {
  getSiteCheckMarketing,
  type SiteCheckFeatureCard,
} from "@/lib/pages/site-check/marketing-content";
import {
  SiteCheckIconBuilding,
  SiteCheckIconChart,
  SiteCheckIconGlobe,
  SiteCheckIconLayout,
  SiteCheckIconLink,
  SiteCheckIconSearch,
  SiteCheckIconSpark,
  SiteCheckIconStore,
  SiteCheckIconTarget,
} from "@/components/tools/SiteCheckIcons";

type Props = { locale: Locale };

function FeatureIcon({ card }: { card: SiteCheckFeatureCard }) {
  const className = "site-check-marketing-card-icon-svg";
  switch (card.icon) {
    case "google":
      return <SiteCheckIconSearch className={className} />;
    case "presence":
      return <SiteCheckIconGlobe className={className} />;
    case "ai-overview":
    case "openai":
      return <SiteCheckIconSpark className={className} />;
    case "technical":
      return <SiteCheckIconLayout className={className} />;
    case "authority":
      return <SiteCheckIconLink className={className} />;
    case "recommend":
      return <SiteCheckIconTarget className={className} />;
    default:
      return <SiteCheckIconSpark className={className} />;
  }
}

function parsePillarHeading(heading: string): { acronym: string; label: string } {
  const parts = heading.split(/\s[—–-]\s/);
  if (parts.length >= 2) {
    return { acronym: parts[0].trim(), label: parts.slice(1).join(" — ").trim() };
  }
  return { acronym: heading.slice(0, 3).toUpperCase(), label: heading };
}

const STEP_ICONS = [SiteCheckIconLink, SiteCheckIconSearch, SiteCheckIconChart] as const;
const AUDIENCE_ICONS = [SiteCheckIconGlobe, SiteCheckIconBuilding, SiteCheckIconStore, SiteCheckIconTarget] as const;
const IMPROVE_ICONS = [
  SiteCheckIconSearch,
  SiteCheckIconLayout,
  SiteCheckIconLink,
  SiteCheckIconGlobe,
  SiteCheckIconSpark,
  SiteCheckIconChart,
] as const;

export function SiteCheckMarketingSections({ locale }: Props) {
  const m = getSiteCheckMarketing(locale);
  const pillarBlocks = m.googleVsAi.blocks.slice(0, 3);
  const channelsBlock = m.googleVsAi.blocks[3];

  const demoMetrics = [
    { id: "organic", line: m.demo.organicLine, icon: SiteCheckIconSearch, highlight: "4" },
    { id: "ai-overview", line: m.demo.aiOverviewLine, icon: SiteCheckIconSpark },
    { id: "openai", line: m.demo.openAiLine, icon: SiteCheckIconSpark },
    { id: "presence", line: m.demo.presenceLine, icon: SiteCheckIconGlobe },
    { id: "health", line: m.demo.healthLine, icon: SiteCheckIconLayout },
    { id: "rec", line: m.demo.recLine, icon: SiteCheckIconTarget, isRec: true },
  ];

  return (
    <div className="site-check-marketing-flow">
      <Section
        tone="white"
        title={m.includes.title}
        subtitle={m.includes.intro}
        align="center"
        className="site-check-marketing-section"
      >
        <ul className="site-check-marketing-grid site-check-marketing-grid--features">
          {m.includes.cards.map((card) => (
            <li key={card.title} className="site-check-marketing-card site-check-marketing-card--feature">
              <div className="site-check-marketing-icon-well">
                <FeatureIcon card={card} />
              </div>
              <h3 className="site-check-marketing-card-title">{card.title}</h3>
              <p className="site-check-marketing-card-text">{card.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="muted" title={m.howItWorks.title} align="center" className="site-check-marketing-section">
        <ol className="site-check-marketing-steps site-check-marketing-steps--flow">
          {m.howItWorks.steps.map((step, i) => {
            const StepIcon = STEP_ICONS[i] ?? SiteCheckIconSearch;
            return (
              <li key={step.title} className="site-check-marketing-step">
                <div className="site-check-marketing-step-top">
                  <span className="site-check-marketing-step-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="site-check-marketing-step-icon-well">
                    <StepIcon className="site-check-marketing-step-icon" />
                  </span>
                </div>
                <h3 className="site-check-marketing-step-title">{step.title}</h3>
                <p className="site-check-marketing-step-text">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      <Section tone="white" title={m.demo.title} align="center" narrow className="site-check-marketing-section">
        <p className="site-check-demo-flag site-check-demo-flag--center" role="status">
          {m.demo.disclaimer}
        </p>
        <div className="site-check-marketing-demo site-check-marketing-demo--cards" aria-hidden="true">
          <div className="site-check-demo-metrics">
            {demoMetrics.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.id}
                  className={`site-check-demo-metric${item.isRec ? " site-check-demo-metric--rec" : ""}`}
                >
                  <div className="site-check-demo-metric-head">
                    <span className="site-check-demo-metric-icon-well">
                      <Icon className="site-check-demo-metric-icon" />
                    </span>
                    {item.highlight ? (
                      <span className="site-check-demo-metric-badge">{item.highlight}</span>
                    ) : null}
                  </div>
                  <p className="site-check-demo-metric-line">{item.line}</p>
                </article>
              );
            })}
          </div>
        </div>
        <p className="site-check-marketing-demo-note site-check-marketing-demo-note--center">{m.demo.footerNote}</p>
      </Section>

      <Section tone="sky" title={m.googleVsAi.title} align="center" className="site-check-marketing-section">
        <ul className="site-check-marketing-pillars">
          {pillarBlocks.map((block) => {
            const { acronym, label } = parsePillarHeading(block.heading);
            return (
              <li key={block.heading} className="site-check-marketing-pillar">
                <h3 className="site-check-marketing-pillar-title">
                  <span className="site-check-marketing-pillar-acronym">{acronym}</span>
                  <span className="site-check-marketing-pillar-label">{label}</span>
                </h3>
                {block.paragraphs.map((p) => (
                  <p key={p} className="site-check-marketing-pillar-text">
                    {p}
                  </p>
                ))}
              </li>
            );
          })}
        </ul>
        {channelsBlock ? (
          <aside className="site-check-marketing-callout" aria-labelledby="site-check-channels-heading">
            <h3 id="site-check-channels-heading" className="site-check-marketing-callout-title">
              {channelsBlock.heading}
            </h3>
            {channelsBlock.paragraphs.map((p) => (
              <p key={p} className="site-check-marketing-callout-text">
                {p}
              </p>
            ))}
          </aside>
        ) : null}
      </Section>

      <Section
        tone="white"
        title={m.audience.title}
        subtitle={m.audience.intro}
        align="center"
        className="site-check-marketing-section"
      >
        <ul className="site-check-marketing-audience site-check-marketing-audience--cards">
          {m.audience.items.map((item, i) => {
            const Icon = AUDIENCE_ICONS[i] ?? SiteCheckIconTarget;
            return (
              <li key={item} className="site-check-marketing-audience-card">
                <span className="site-check-marketing-icon-well site-check-marketing-icon-well--sm">
                  <Icon className="site-check-marketing-card-icon-svg" />
                </span>
                <p className="site-check-marketing-audience-text">{item}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section
        tone="muted"
        title={m.improve.title}
        subtitle={m.improve.intro}
        align="center"
        className="site-check-marketing-section"
      >
        <ul className="site-check-marketing-tips site-check-marketing-tips--cards">
          {m.improve.tips.map((tip, i) => {
            const Icon = IMPROVE_ICONS[i] ?? SiteCheckIconSpark;
            return (
              <li key={tip.title} className="site-check-marketing-tip site-check-marketing-tip--card">
                <span className="site-check-marketing-icon-well site-check-marketing-icon-well--sm">
                  <Icon className="site-check-marketing-card-icon-svg" />
                </span>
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
            );
          })}
        </ul>
      </Section>

      <Section tone="dark" className="site-check-marketing-cta site-check-marketing-cta--prominent">
        <div className="site-check-marketing-cta-inner">
          <h2 className="site-check-marketing-cta-title">{m.pageCta.title}</h2>
          <p className="site-check-marketing-cta-body">{m.pageCta.body}</p>
          <div className="site-check-marketing-cta-actions">
            <a href={m.pageCta.primaryHref} className="btn btn-primary btn-lg site-check-cta-btn site-check-cta-btn--primary">
              {m.pageCta.primaryLabel}
            </a>
            <a
              href={m.pageCta.secondaryHref}
              className="btn btn-lg site-check-cta-btn site-check-cta-btn--secondary"
            >
              {m.pageCta.secondaryLabel}
            </a>
          </div>
        </div>
      </Section>
    </div>
  );
}