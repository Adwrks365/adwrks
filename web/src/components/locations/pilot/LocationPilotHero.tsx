import Link from "next/link";
import { ServicePhoneLink } from "@/components/services/shared/ServiceCtas";
import { ServicePrimaryCta } from "@/components/services/shared/ServiceCtas";
import { Container } from "@/components/ui/Container";
import { HUB_HE_PATH } from "@/lib/pages/locations/paths";
import type { LocationPilotPageContent } from "@/lib/pages/locations/pilot/location-pilot-types";

type LocationPilotHeroProps = {
  content: LocationPilotPageContent;
};

export function LocationPilotHero({ content }: LocationPilotHeroProps) {
  const hero = content.hero;

  return (
    <>
      <header className="sp-hero sp-hero--location sp-hero--location-pilot loc-pilot-hero">
        <div className="sp-hero-bg" aria-hidden="true" />
        <Container>
          <div className="loc-pilot-hero-shell">
            <p className="sp-hero-badge">{hero.badge}</p>
            <h1 className="sp-hero-title">{hero.h1}</h1>
            <p className="sp-hero-lead loc-pilot-hero-lead">{hero.lead}</p>
            <p className="loc-pilot-hero-sub">{hero.subLead}</p>
            <div className="loc-pilot-hero-actions sp-hero-actions">
              <ServicePrimaryCta
                label={hero.primaryCta}
                className="btn btn-primary btn-lg sp-cta-primary loc-pilot-hero-cta-primary"
              />
              <ServicePhoneLink tone="light" />
            </div>
            <p className="loc-pilot-hero-perks">{hero.perkLine}</p>
          </div>
        </Container>
      </header>

      <div className="loc-pilot-breadcrumb-bar">
        <Container>
          <nav className="article-breadcrumbs loc-pilot-breadcrumbs" aria-label="מיקום בעמוד">
            <ol className="article-breadcrumbs-list">
              <li className="article-breadcrumbs-item">
                <Link href="/" className="article-breadcrumbs-link">
                  דף הבית
                </Link>
              </li>
              <li className="article-breadcrumbs-item" aria-hidden="true">
                <span className="article-breadcrumbs-sep">›</span>
              </li>
              <li className="article-breadcrumbs-item">
                <Link href={HUB_HE_PATH} className="article-breadcrumbs-link">
                  אזורי פעילות
                </Link>
              </li>
              <li className="article-breadcrumbs-item" aria-hidden="true">
                <span className="article-breadcrumbs-sep">›</span>
              </li>
              <li className="article-breadcrumbs-item article-breadcrumbs-item--current">
                <span className="article-breadcrumbs-current loc-pilot-breadcrumb-current" aria-current="page">
                  {content.breadcrumbCurrent}
                </span>
              </li>
            </ol>
          </nav>
        </Container>
      </div>
    </>
  );
}