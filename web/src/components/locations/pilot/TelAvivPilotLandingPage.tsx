import Link from "next/link";
import { CommercialFinalCta } from "@/components/commercial/CommercialFinalCta";
import { CommercialMidCta } from "@/components/commercial/CommercialMidCta";
import { ContextualPopupRegistrar } from "@/components/popups/ContextualPopupRegistrar";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import { ServiceHero } from "@/components/services/shared/ServiceHero";
import { ServicePhoneLink } from "@/components/services/shared/ServiceCtas";
import { ServiceProcessTimeline } from "@/components/services/shared/ServiceProcessTimeline";
import { ServicePrimaryCta } from "@/components/services/shared/ServiceCtas";
import { ServiceRelatedServices } from "@/components/services/shared/ServiceRelatedServices";
import { PartnerBadges } from "@/components/trust/PartnerBadges";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import type { LocationView } from "@/lib/pages/locations/registry";
import { locationPopupConfig } from "@/lib/pages/locations/popup";
import { CONTACT_TESTIMONIALS } from "@/lib/pages/contact-content";
import {
  TEL_AVIV_PILOT_BUSINESS_TYPES,
  TEL_AVIV_PILOT_CONTACT,
  TEL_AVIV_PILOT_DIFFERENTIATORS,
  TEL_AVIV_PILOT_FAQ,
  TEL_AVIV_PILOT_HERO,
  TEL_AVIV_PILOT_LOCAL_GUIDE,
  TEL_AVIV_PILOT_NATIONWIDE,
  TEL_AVIV_PILOT_PRICING,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_SERVICES,
  TEL_AVIV_PILOT_SITE_CHECK,
  TEL_AVIV_PILOT_TESTIMONIALS,
  TEL_AVIV_PILOT_TRUST,
} from "@/lib/pages/locations/pilot/tel-aviv-pilot-he";
import { LocationPageContactForm } from "../LocationPageContactForm";

type TelAvivPilotLandingPageProps = {
  view: LocationView;
};

export function TelAvivPilotLandingPage({ view }: TelAvivPilotLandingPageProps) {
  const c = view.copy;
  const popupConfig = locationPopupConfig(view, "he");

  return (
    <article className="sp-page structured-page service-page sp-page--location sp-page--tel-aviv-pilot">
      <ServiceHero
        className="sp-hero--location sp-hero--location-pilot"
        badge={TEL_AVIV_PILOT_HERO.badge}
        title={TEL_AVIV_PILOT_HERO.h1}
        lead={TEL_AVIV_PILOT_HERO.lead}
        actions={
          <div className="loc-pilot-hero-actions">
            <ServicePrimaryCta label={TEL_AVIV_PILOT_HERO.primaryCta} className="btn btn-primary btn-lg sp-cta-primary" />
            <Button href={TEL_AVIV_PILOT_SITE_CHECK.href} variant="outline" size="lg" className="sp-cta-tertiary">
              {TEL_AVIV_PILOT_HERO.siteCheckCta}
            </Button>
            <ServicePhoneLink tone="light" />
          </div>
        }
      />
      <Container className="loc-pilot-hero-extras">
        <p className="loc-pilot-hero-sub">{TEL_AVIV_PILOT_HERO.subLead}</p>
        <p className="loc-pilot-hero-perks">{TEL_AVIV_PILOT_HERO.perkLine}</p>
      </Container>

      <section className="loc-pilot-trust" aria-label="אמינות ושותפויות">
        <Container>
          <div className="loc-pilot-trust-inner">
            <PartnerBadges variant="compact" className="loc-pilot-trust-badges" />
            <ul className="loc-pilot-trust-list">
              <li>{TEL_AVIV_PILOT_TRUST.since}</li>
              <li>{TEL_AVIV_PILOT_TRUST.clients}</li>
              <li>{TEL_AVIV_PILOT_TRUST.nationwide}</li>
              <li>{TEL_AVIV_PILOT_TRUST.experience}</li>
            </ul>
          </div>
        </Container>
      </section>

      <Section tone="white" label={TEL_AVIV_PILOT_SERVICES.label} title={TEL_AVIV_PILOT_SERVICES.title} align="start">
        <p className="sp-body-lead sp-body-lead--narrow">{TEL_AVIV_PILOT_SERVICES.intro}</p>
        <ul className="loc-pilot-service-grid">
          {TEL_AVIV_PILOT_SERVICES.cards.map((card) => (
            <li key={card.href} className="loc-pilot-service-card">
              <h3 className="loc-pilot-service-card-title">
                <Link href={card.href}>{card.title}</Link>
              </h3>
              <p className="loc-pilot-service-card-text">{card.text}</p>
              <Link href={card.href} className="loc-pilot-service-card-link">
                לעמוד השירות
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="sky" title={TEL_AVIV_PILOT_DIFFERENTIATORS.title} align="start">
        <div className="loc-pilot-benefits-grid">
          {TEL_AVIV_PILOT_DIFFERENTIATORS.items.map((item) => (
            <article key={item.title} className="loc-pilot-benefit-card">
              <h3 className="loc-pilot-benefit-title">{item.title}</h3>
              <p className="loc-pilot-benefit-text">{item.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="white" title={TEL_AVIV_PILOT_PRICING.title} align="start">
        {TEL_AVIV_PILOT_PRICING.body.map((p) => (
          <p key={p.slice(0, 24)} className="sp-body-lead">
            {p}
          </p>
        ))}
        <ul className="sp-check-list sp-check-list--inline loc-pilot-pricing-bullets">
          {TEL_AVIV_PILOT_PRICING.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
        <p className="loc-pilot-pricing-cta">
          <Button href={TEL_AVIV_PILOT_PRICING.pricingHref} variant="primary" size="lg">
            {TEL_AVIV_PILOT_PRICING.cta}
          </Button>
        </p>
      </Section>

      <Section tone="muted" title={TEL_AVIV_PILOT_BUSINESS_TYPES.title} align="start">
        <ul className="loc-pilot-business-grid">
          {TEL_AVIV_PILOT_BUSINESS_TYPES.items.map((item) => (
            <li key={item.title} className="loc-pilot-business-card">
              <h3 className="loc-pilot-business-title">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="white"
        label={TEL_AVIV_PILOT_LOCAL_GUIDE.label}
        title={TEL_AVIV_PILOT_LOCAL_GUIDE.title}
        align="start"
      >
        <ul className="sp-check-list sp-check-list--inline">
          {TEL_AVIV_PILOT_LOCAL_GUIDE.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="loc-pilot-example">{TEL_AVIV_PILOT_LOCAL_GUIDE.example}</p>
      </Section>

      <Section tone="sky" title={TEL_AVIV_PILOT_NATIONWIDE.title} align="start">
        {TEL_AVIV_PILOT_NATIONWIDE.body.map((p) => (
          <p key={p.slice(0, 20)} className="sp-body-lead">
            {p}
          </p>
        ))}
        <ul className="loc-pilot-nationwide-benefits">
          {TEL_AVIV_PILOT_NATIONWIDE.benefits.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </Section>

      <Section tone="white" label={TEL_AVIV_PILOT_PROCESS.label} title={TEL_AVIV_PILOT_PROCESS.title} align="start">
        <ServiceProcessTimeline steps={TEL_AVIV_PILOT_PROCESS.steps} />
      </Section>

      <CommercialMidCta eyebrow="ייעוץ שיווקי" title={TEL_AVIV_PILOT_PROCESS.cta} body="">
        <ServicePrimaryCta label={TEL_AVIV_PILOT_HERO.primaryCta} />
      </CommercialMidCta>

      <Section tone="muted" align="start" title={TEL_AVIV_PILOT_TESTIMONIALS.title}>
        <div className="loc-pilot-testimonials">
          {CONTACT_TESTIMONIALS.items.map((item) => (
            <figure key={item.name} className="loc-pilot-testimonial">
              <blockquote>{item.content}</blockquote>
              <figcaption>
                <span className="loc-pilot-testimonial-name">{item.name}</span>
                <span className="loc-pilot-testimonial-role">{item.title}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p>
          <Link href={TEL_AVIV_PILOT_TESTIMONIALS.moreHref}>{TEL_AVIV_PILOT_TESTIMONIALS.moreLabel}</Link>
          {" · "}
          <Link href="/about-us/">אודות החברה</Link>
        </p>
      </Section>

      <Section tone="white" title={TEL_AVIV_PILOT_SITE_CHECK.title} align="start" className="loc-pilot-site-check">
        <p className="sp-body-lead sp-body-lead--narrow">{TEL_AVIV_PILOT_SITE_CHECK.body}</p>
        <Button href={TEL_AVIV_PILOT_SITE_CHECK.href} variant="primary" size="lg">
          {TEL_AVIV_PILOT_SITE_CHECK.cta}
        </Button>
      </Section>

      <Section tone="sky" title="שאלות נפוצות — שיווק דיגיטלי בתל אביב" align="center" className="sp-section-faq">
        <ServiceFaq items={TEL_AVIV_PILOT_FAQ} />
      </Section>

      <Section tone="white" title={TEL_AVIV_PILOT_CONTACT.title} align="center" className="sp-section-contact">
        <p className="sp-body-lead sp-body-lead--narrow sp-body-lead--centered">{TEL_AVIV_PILOT_CONTACT.intro}</p>
        <LocationPageContactForm
          locale="he"
          pageTitle={TEL_AVIV_PILOT_HERO.h1}
          pagePath={view.path}
          submitLabel={TEL_AVIV_PILOT_CONTACT.submitLabel}
        />
      </Section>

      <Section tone="muted" title={c.nearbyTitle} align="start">
        <p className="sp-body-lead sp-body-lead--narrow">{c.nearbyIntro}</p>
        <ServiceRelatedServices services={view.nearby} locale="he" />
        <p className="sp-areas-note">
          <Link href={view.hubHref}>לכל אזורי השירות</Link>
        </p>
      </Section>

      <CommercialFinalCta
        eyebrow="ייעוץ שיווקי"
        title="הגיע הזמן להפיק יותר מתקציב השיווק שלכם"
        body="ספרו על העסק והאתגרים בשוק — נחזור עם כיוון מעשי."
        primaryLabel={TEL_AVIV_PILOT_HERO.primaryCta}
      />

      <ContextualPopupRegistrar config={popupConfig} />
    </article>
  );
}