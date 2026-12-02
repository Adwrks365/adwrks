import Link from "next/link";
import { CommercialFinalCta } from "@/components/commercial/CommercialFinalCta";
import { ContextualPopupRegistrar } from "@/components/popups/ContextualPopupRegistrar";
import { ServiceFaq } from "@/components/services/shared/ServiceFaq";
import { ServiceEditorialImage } from "@/components/services/shared/ServiceEditorialImage";
import { ServiceRelatedServices } from "@/components/services/shared/ServiceRelatedServices";
import { SiteCheckIconLayout } from "@/components/tools/SiteCheckIcons";
import { PartnerBadges } from "@/components/trust/PartnerBadges";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { LineIcon } from "@/components/ui/LineIcon";
import { Section } from "@/components/ui/Section";
import type { LocationView } from "@/lib/pages/locations/registry";
import { telAvivPilotPopupConfig } from "@/lib/pages/locations/pilot/tel-aviv-pilot-popup";
import { CONTACT_TESTIMONIALS } from "@/lib/pages/contact-content";
import {
  TEL_AVIV_PILOT_BUSINESS_TYPES,
  TEL_AVIV_PILOT_CONTACT,
  TEL_AVIV_PILOT_FAQ,
  TEL_AVIV_PILOT_FAQ_TITLE,
  TEL_AVIV_PILOT_FINAL_CTA,
  TEL_AVIV_PILOT_HERO,
  TEL_AVIV_PILOT_LOCAL_NATIONWIDE,
  TEL_AVIV_PILOT_PROCESS,
  TEL_AVIV_PILOT_SERVICES,
  TEL_AVIV_PILOT_SITE_CHECK,
  TEL_AVIV_PILOT_TESTIMONIALS,
  TEL_AVIV_PILOT_TRUST,
  TEL_AVIV_PILOT_VALUE,
} from "@/lib/pages/locations/pilot/tel-aviv-pilot-he";
import { LocationPageContactForm } from "../LocationPageContactForm";
import { PilotIcon } from "./PilotIcon";
import { TelAvivPilotHero } from "./TelAvivPilotHero";
import { TelAvivPilotProcess } from "./TelAvivPilotProcess";

const LOCAL_EDITORIAL = {
  src: "https://adwrks.co.il/wp-content/uploads/digital-marketing-agency.webp",
  width: 800,
  height: 533,
  alt: "אסטרטגיית שיווק דיגיטלי בפריסה ארצית",
} as const;

type TelAvivPilotLandingPageProps = {
  view: LocationView;
};

export function TelAvivPilotLandingPage({ view }: TelAvivPilotLandingPageProps) {
  const c = view.copy;
  const popupConfig = telAvivPilotPopupConfig(view, "he");

  return (
    <article className="sp-page structured-page service-page sp-page--location sp-page--tel-aviv-pilot">
      <TelAvivPilotHero />

      <section className="loc-pilot-trust" aria-label="אמינות ושותפויות">
        <Container>
          <div className="loc-pilot-trust-shell">
            <div className="loc-pilot-trust-partners">
              <PartnerBadges variant="standard" className="loc-pilot-trust-badges" />
            </div>
            <ul className="loc-pilot-trust-stats">
              <li>
                <span className="loc-pilot-trust-stat-value">2018</span>
                <span className="loc-pilot-trust-stat-label">מאז</span>
              </li>
              <li>
                <span className="loc-pilot-trust-stat-value">185+</span>
                <span className="loc-pilot-trust-stat-label">לקוחות פעילים</span>
              </li>
              <li>
                <span className="loc-pilot-trust-stat-label loc-pilot-trust-stat-label--solo">{TEL_AVIV_PILOT_TRUST.nationwide}</span>
              </li>
            </ul>
          </div>
        </Container>
      </section>

      <Section
        tone="white"
        label={TEL_AVIV_PILOT_SERVICES.label}
        title={TEL_AVIV_PILOT_SERVICES.title}
        align="center"
        className="loc-pilot-section-services"
      >
        <p className="loc-pilot-lead">{TEL_AVIV_PILOT_SERVICES.intro}</p>
        <ul className="loc-pilot-service-grid">
          {TEL_AVIV_PILOT_SERVICES.cards.map((card) => (
            <li key={`${card.href}-${card.title}`} className="loc-pilot-service-card">
              <span className="loc-pilot-service-icon loc-pilot-icon-shell" aria-hidden="true">
                <PilotIcon name={card.icon} />
              </span>
              <h3 className="loc-pilot-service-card-title">
                <Link href={card.href}>{card.title}</Link>
              </h3>
              <p className="loc-pilot-service-card-text">{card.text}</p>
              <Link href={card.href} className="loc-pilot-service-card-link">
                למידע נוסף
                <LineIcon name="arrow-left" className="loc-pilot-link-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="sky" title={TEL_AVIV_PILOT_VALUE.title} align="center" className="loc-pilot-value-section">
        {TEL_AVIV_PILOT_VALUE.paragraphs.slice(0, 1).map((p) => (
          <p key={p.slice(0, 28)} className="loc-pilot-lead">
            {p}
          </p>
        ))}
        <ul className="loc-pilot-value-grid">
          {TEL_AVIV_PILOT_VALUE.benefitCards.map((item) => (
            <li key={item.shortTitle} className="loc-pilot-value-card">
              <span className="loc-pilot-value-icon loc-pilot-icon-shell" aria-hidden="true">
                <PilotIcon name={item.icon} />
              </span>
              <h3 className="loc-pilot-value-card-title">{item.shortTitle}</h3>
              <p className="loc-pilot-value-card-text">{item.text}</p>
            </li>
          ))}
        </ul>
        <p className="loc-pilot-value-tagline">{TEL_AVIV_PILOT_VALUE.tagline}</p>
        <p className="loc-pilot-pricing-cta">
          <Button href={TEL_AVIV_PILOT_VALUE.pricingHref} variant="primary" size="lg">
            {TEL_AVIV_PILOT_VALUE.pricingCta}
          </Button>
        </p>
      </Section>

      <Section
        tone="muted"
        title={TEL_AVIV_PILOT_BUSINESS_TYPES.title}
        align="center"
        className="loc-pilot-section-business"
      >
        <ul className="loc-pilot-business-grid">
          {TEL_AVIV_PILOT_BUSINESS_TYPES.items.map((item) => (
            <li key={item.title} className="loc-pilot-business-card">
              <span className="loc-pilot-business-icon loc-pilot-icon-shell" aria-hidden="true">
                <PilotIcon name={item.icon} />
              </span>
              <h3 className="loc-pilot-business-title">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="white"
        label={TEL_AVIV_PILOT_LOCAL_NATIONWIDE.label}
        title={TEL_AVIV_PILOT_LOCAL_NATIONWIDE.title}
        align="center"
        className="loc-pilot-local-section"
      >
        <div className="loc-pilot-local-split">
          <div className="loc-pilot-local-copy">
            {TEL_AVIV_PILOT_LOCAL_NATIONWIDE.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="loc-pilot-local-para">
                {p}
              </p>
            ))}
          </div>
          <div className="loc-pilot-local-visual">
            <ServiceEditorialImage
              src={LOCAL_EDITORIAL.src}
              alt={LOCAL_EDITORIAL.alt}
              width={LOCAL_EDITORIAL.width}
              height={LOCAL_EDITORIAL.height}
              className="loc-pilot-local-image"
            />
          </div>
        </div>
        <ul className="loc-pilot-local-examples">
          {TEL_AVIV_PILOT_LOCAL_NATIONWIDE.examples.map((ex) => (
            <li key={ex.title} className="loc-pilot-local-example-card">
              <h3 className="loc-pilot-local-example-title">{ex.title}</h3>
              <p>{ex.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="sky"
        label={TEL_AVIV_PILOT_PROCESS.label}
        title={TEL_AVIV_PILOT_PROCESS.title}
        align="center"
        className="loc-pilot-section-process"
      >
        <TelAvivPilotProcess steps={TEL_AVIV_PILOT_PROCESS.steps} />
      </Section>

      <Section tone="muted" align="center" title={TEL_AVIV_PILOT_TESTIMONIALS.title} className="loc-pilot-section-testimonials">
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
        <p className="loc-pilot-testimonials-more">
          <Link href={TEL_AVIV_PILOT_TESTIMONIALS.moreHref} className="loc-pilot-text-link">
            {TEL_AVIV_PILOT_TESTIMONIALS.moreLabel}
          </Link>
          {" · "}
          <Link href="/about-us/" className="loc-pilot-text-link">
            אודות החברה
          </Link>
        </p>
      </Section>

      <Section tone="white" align="center" className="loc-pilot-section-site-check">
        <div className="loc-pilot-site-check-banner">
          <div className="loc-pilot-site-check-copy">
            <h2 className="loc-pilot-site-check-title">{TEL_AVIV_PILOT_SITE_CHECK.title}</h2>
            <p className="loc-pilot-site-check-body">{TEL_AVIV_PILOT_SITE_CHECK.body}</p>
            <Button href={TEL_AVIV_PILOT_SITE_CHECK.href} variant="primary" size="lg">
              {TEL_AVIV_PILOT_SITE_CHECK.cta}
            </Button>
          </div>
          <div className="loc-pilot-site-check-visual" aria-hidden="true">
            <SiteCheckIconLayout className="loc-pilot-site-check-icon" />
          </div>
        </div>
      </Section>

      <Section tone="sky" title={TEL_AVIV_PILOT_FAQ_TITLE} align="center" className="loc-pilot-section-faq sp-section-faq">
        <ServiceFaq items={TEL_AVIV_PILOT_FAQ} />
      </Section>

      <Section tone="white" title={TEL_AVIV_PILOT_CONTACT.title} align="center" className="loc-pilot-section-contact sp-section-contact">
        <p className="loc-pilot-lead loc-pilot-lead--centered">{TEL_AVIV_PILOT_CONTACT.intro}</p>
        <LocationPageContactForm
          locale="he"
          pageTitle={TEL_AVIV_PILOT_HERO.h1}
          pagePath={view.path}
          submitLabel={TEL_AVIV_PILOT_CONTACT.submitLabel}
        />
      </Section>

      <Section tone="muted" title={c.nearbyTitle} align="center" className="loc-pilot-section-nearby">
        <p className="loc-pilot-lead loc-pilot-lead--centered">{c.nearbyIntro}</p>
        <div className="loc-pilot-nearby-grid">
          <ServiceRelatedServices services={view.nearby} locale="he" />
        </div>
        <p className="loc-pilot-areas-note">
          <Link href={view.hubHref}>לכל אזורי השירות</Link>
        </p>
      </Section>

      <CommercialFinalCta
        eyebrow="ייעוץ שיווקי"
        title={TEL_AVIV_PILOT_FINAL_CTA.title}
        body={TEL_AVIV_PILOT_FINAL_CTA.body}
        primaryLabel={TEL_AVIV_PILOT_HERO.primaryCta}
        className="loc-pilot-final-cta"
      />

      <ContextualPopupRegistrar config={popupConfig} />
    </article>
  );
}