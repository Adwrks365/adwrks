import Link from "next/link";
import { ServicePhoneLink } from "@/components/services/shared/ServiceCtas";
import { ServicePrimaryCta } from "@/components/services/shared/ServiceCtas";
import { Container } from "@/components/ui/Container";
import type { Locale } from "@/i18n/routing";
import { geographyBreadcrumbItems } from "@/lib/pages/locations/location-geography";
import { HUB_EN_PATH, HUB_HE_PATH } from "@/lib/pages/locations/paths";
import type { LocationPilotPageContent } from "@/lib/pages/locations/pilot/location-pilot-types";

type LocationPilotHeroProps = {
  content: LocationPilotPageContent;
  entityId?: string;
  pagePath?: string;
  locale?: Locale;
};

export function LocationPilotHero({ content, entityId, pagePath, locale = "he" }: LocationPilotHeroProps) {
  const hero = content.hero;
  const isEn = locale === "en";
  const regionTrail =
    content.pageKind === "region" && entityId && pagePath
      ? geographyBreadcrumbItems(entityId, locale, content.breadcrumbCurrent, pagePath)
      : null;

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
          <nav className="article-breadcrumbs loc-pilot-breadcrumbs" aria-label={isEn ? "Breadcrumb" : "מיקום בעמוד"}>
            <ol className="article-breadcrumbs-list">
              {(regionTrail ?? [
                { name: isEn ? "Home" : "דף הבית", item: isEn ? "/en/" : "/" },
                { name: isEn ? "Service areas" : "אזורי פעילות", item: isEn ? HUB_EN_PATH : HUB_HE_PATH },
                { name: content.breadcrumbCurrent, item: pagePath },
              ]).flatMap((crumb, index, list) => {
                const isLast = index === list.length - 1;
                const nodes = [
                  <li key={`crumb-${index}`} className="article-breadcrumbs-item">
                    {!isLast && crumb.item ? (
                      <Link href={crumb.item} className="article-breadcrumbs-link">
                        {crumb.name}
                      </Link>
                    ) : (
                      <span
                        className="article-breadcrumbs-current loc-pilot-breadcrumb-current"
                        aria-current={isLast ? "page" : undefined}
                      >
                        {crumb.name}
                      </span>
                    )}
                  </li>,
                ];
                if (!isLast) {
                  nodes.push(
                    <li key={`sep-${index}`} className="article-breadcrumbs-item" aria-hidden="true">
                      <span className="article-breadcrumbs-sep">›</span>
                    </li>,
                  );
                }
                return nodes;
              })}
            </ol>
          </nav>
        </Container>
      </div>
    </>
  );
}