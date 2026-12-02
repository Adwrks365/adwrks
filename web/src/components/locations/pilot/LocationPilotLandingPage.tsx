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
import { locationPilotPopupConfig } from "@/lib/pages/locations/pilot/location-pilot-popup";
import type { LocationPilotPageContent } from "@/lib/pages/locations/pilot/location-pilot-types";
import {
  TEL_AVIV_PILOT_SITE_CHECK,
  TEL_AVIV_PILOT_TESTIMONIALS,
  TEL_AVIV_PILOT_TRUST,
} from "@/lib/pages/locations/pilot/tel-aviv-pilot-he";
import { CONTACT_TESTIMONIALS } from "@/lib/pages/contact-content";
import { LocationPageContactForm } from "../LocationPageContactForm";
import { LocationPilotHero } from "./LocationPilotHero";
import { PilotIcon } from "./PilotIcon";
import { TelAvivPilotProcess } from "./TelAvivPilotProcess";

const LOCAL_EDITORIAL = {
  src: "https://adwrks.co.il/wp-content/uploads/digital-marketing-agency.webp",
  width: 800,
  height: 533,
} as const;

type LocationPilotLandingPageProps = {
  view: LocationView;
  content: LocationPilotPageContent;
};

export function LocationPilotLandingPage({ view, content }: LocationPilotLandingPageProps) {
  const c = view.copy;
  const popupConfig = locationPilotPopupConfig(view, "he");
  const pageClass =
    content.pageClassSuffix === "tel-aviv-pilot"
      ? "sp-page--tel-aviv-pilot"
      : content.pageKind === "region"
        ? "sp-page--tel-aviv-pilot sp-page--location-pilot-wave2"
        : "sp-page--tel-aviv-pilot sp-page--location-pilot-wave1";

  return (
    <article className={`sp-page structured-page service-page sp-page--location ${pageClass}`}>
      <LocationPilotHero content={content} entityId={view.id} pagePath={view.path} />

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
                <span className="loc-pilot-trust-stat-label loc-pilot-trust-stat-label--solo">
                  {TEL_AVIV_PILOT_TRUST.nationwide}
                </span>
              </li>
            </ul>
          </div>
        </Container>
      </section>

      <Section tone="white" label={content.services.label} title={content.services.title} align="center" className="loc-pilot-section-services">
        <p className="loc-pilot-lead">{content.services.intro}</p>
        <ul className="loc-pilot-service-grid">
          {content.services.cards.map((card) => (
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

      <Section tone="sky" title={content.value.title} align="center" className="loc-pilot-value-section">
        <p className="loc-pilot-lead">{content.value.leadParagraph}</p>
        <ul className="loc-pilot-value-grid">
          {content.value.benefitCards.map((item) => (
            <li key={item.shortTitle} className="loc-pilot-value-card">
              <span className="loc-pilot-value-icon loc-pilot-icon-shell" aria-hidden="true">
                <PilotIcon name={item.icon} />
              </span>
              <h3 className="loc-pilot-value-card-title">{item.shortTitle}</h3>
              <p className="loc-pilot-value-card-text">{item.text}</p>
            </li>
          ))}
        </ul>
        <p className="loc-pilot-value-tagline">{content.value.tagline}</p>
        <p className="loc-pilot-pricing-cta">
          <Button href={content.value.pricingHref} variant="primary" size="lg">
            {content.value.pricingCta}
          </Button>
        </p>
      </Section>

      <Section tone="muted" title={content.businessTypes.title} align="center" className="loc-pilot-section-business">
        <ul className="loc-pilot-business-grid">
          {content.businessTypes.items.map((item) => (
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
        label={content.localNationwide.label}
        title={content.localNationwide.title}
        align="center"
        className="loc-pilot-local-section"
      >
        <div className="loc-pilot-local-split">
          <div className="loc-pilot-local-copy">
            {content.localNationwide.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="loc-pilot-local-para">
                {p}
              </p>
            ))}
          </div>
          <div className="loc-pilot-local-visual">
            <ServiceEditorialImage
              src={LOCAL_EDITORIAL.src}
              alt={content.localNationwide.editorialImageAlt}
              width={LOCAL_EDITORIAL.width}
              height={LOCAL_EDITORIAL.height}
              className="loc-pilot-local-image"
            />
          </div>
        </div>
        <ul className="loc-pilot-local-examples">
          {content.localNationwide.examples.map((ex) => (
            <li key={ex.title} className="loc-pilot-local-example-card">
              <h3 className="loc-pilot-local-example-title">{ex.title}</h3>
              <p>{ex.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        tone="sky"
        label={content.process.label}
        title={content.process.title}
        align="center"
        className="loc-pilot-section-process"
      >
        <TelAvivPilotProcess steps={content.process.steps} />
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

      <Section tone="sky" title={content.faqTitle} align="center" className="loc-pilot-section-faq sp-section-faq">
        <ServiceFaq items={content.faq} />
      </Section>

      <Section tone="white" title={content.contact.title} align="center" className="loc-pilot-section-contact sp-section-contact">
        <p className="loc-pilot-lead loc-pilot-lead--centered">{content.contact.intro}</p>
        <LocationPageContactForm
          locale="he"
          pageTitle={content.hero.h1}
          pagePath={view.path}
          submitLabel={content.contact.submitLabel}
        />
      </Section>

      {content.regionCities ? (
        <Section
          tone="muted"
          title={content.regionCities.title}
          align="center"
          className="loc-pilot-section-nearby loc-pilot-section-region-cities"
        >
          <p className="loc-pilot-lead loc-pilot-lead--centered">{content.regionCities.intro}</p>
          <ul className="loc-pilot-nearby-grid loc-pilot-region-cities-grid">
            {content.regionCities.cities.map((city) => (
              <li key={city.href} className="loc-pilot-region-city-card">
                <Link href={city.href} className="loc-pilot-text-link">
                  {city.label}
                </Link>
                {city.description ? <p className="loc-pilot-region-city-desc">{city.description}</p> : null}
              </li>
            ))}
          </ul>
          <p className="loc-pilot-areas-note">
            <Link href={view.hubHref}>לכל אזורי השירות</Link>
          </p>
        </Section>
      ) : (
        <Section tone="muted" title={c.nearbyTitle} align="center" className="loc-pilot-section-nearby">
          <p className="loc-pilot-lead loc-pilot-lead--centered">{c.nearbyIntro}</p>
          <div className="loc-pilot-nearby-grid">
            <ServiceRelatedServices services={view.nearby} locale="he" />
          </div>
          <p className="loc-pilot-areas-note">
            <Link href={view.hubHref}>לכל אזורי השירות</Link>
          </p>
        </Section>
      )}

      <CommercialFinalCta
        eyebrow="ייעוץ שיווקי"
        title={content.finalCta.title}
        body={content.finalCta.body}
        primaryLabel={content.hero.primaryCta}
        className="loc-pilot-final-cta"
      />

      <ContextualPopupRegistrar config={popupConfig} />
    </article>
  );
}