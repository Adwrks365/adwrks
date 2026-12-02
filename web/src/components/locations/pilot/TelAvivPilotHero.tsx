import Link from "next/link";
import { ServicePhoneLink } from "@/components/services/shared/ServiceCtas";
import { ServicePrimaryCta } from "@/components/services/shared/ServiceCtas";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HUB_HE_PATH } from "@/lib/pages/locations/paths";
import { TEL_AVIV_PILOT_HERO, TEL_AVIV_PILOT_SITE_CHECK } from "@/lib/pages/locations/pilot/tel-aviv-pilot-he";

/** Short label for breadcrumb trail (current page). */
const BREADCRUMB_CURRENT = "שיווק דיגיטלי בתל אביב";

export function TelAvivPilotHero() {
  return (
    <>
      <header className="sp-hero sp-hero--location sp-hero--location-pilot loc-pilot-hero">
        <div className="sp-hero-bg" aria-hidden="true" />
        <Container>
          <div className="loc-pilot-hero-shell">
            <p className="sp-hero-badge">{TEL_AVIV_PILOT_HERO.badge}</p>
            <h1 className="sp-hero-title">{TEL_AVIV_PILOT_HERO.h1}</h1>
            <p className="sp-hero-lead loc-pilot-hero-lead">{TEL_AVIV_PILOT_HERO.lead}</p>
            <p className="loc-pilot-hero-sub">{TEL_AVIV_PILOT_HERO.subLead}</p>
            <div className="loc-pilot-hero-actions sp-hero-actions">
              <ServicePrimaryCta
                label={TEL_AVIV_PILOT_HERO.primaryCta}
                className="btn btn-primary btn-lg sp-cta-primary loc-pilot-hero-cta-primary"
              />
              <Button
                href={TEL_AVIV_PILOT_SITE_CHECK.href}
                variant="outline"
                size="lg"
                className="sp-cta-tertiary loc-pilot-hero-cta-secondary"
              >
                {TEL_AVIV_PILOT_HERO.siteCheckCta}
              </Button>
              <ServicePhoneLink tone="light" />
            </div>
            <p className="loc-pilot-hero-perks">{TEL_AVIV_PILOT_HERO.perkLine}</p>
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
                  {BREADCRUMB_CURRENT}
                </span>
              </li>
            </ol>
          </nav>
        </Container>
      </div>
    </>
  );
}