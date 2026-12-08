import Link from "next/link";
import { ToolBreadcrumbs } from "@/components/pages/ToolBreadcrumbs";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import type { Locale } from "@/i18n/routing";
import { liveToolsForHub, liveToolsNavGroups, type PublicToolDefinition } from "@/lib/tools/catalog";
import type { ToolsHubView } from "@/lib/tools/registry";
import { toolBreadcrumbs } from "@/lib/tools/schema";

function ToolIcon({ tool }: { tool: PublicToolDefinition }) {
  const label = tool.icon === "gauge" ? "⚡" : tool.icon === "roi" ? "📊" : "🔍";
  return (
    <span className="tools-card-icon" aria-hidden="true">
      {label}
    </span>
  );
}

export function ToolsHubPage({ view }: { view: ToolsHubView }) {
  const { locale, copy, path } = view;
  const dir = locale === "en" ? "ltr" : "rtl";
  const groups = liveToolsNavGroups(locale);
  const crumbs = toolBreadcrumbs(path, locale, copy.title).slice(0, 2);

  return (
    <article className="sp-page structured-page tools-hub-page" dir={dir}>
      <Section tone="white" className="tools-hub-hero">
        <Container narrow>
          <ToolBreadcrumbs items={crumbs} dir={dir} />
          <h1 className="tools-hub-title">{copy.title}</h1>
          <p className="tools-hub-intro">{copy.intro}</p>
          <p className="tools-hub-note">{copy.articleNote}</p>
        </Container>
      </Section>

      {groups.map((group) => {
        const tools = liveToolsForHub(locale).filter((t) => t.category === group.id);
        if (tools.length === 0) return null;
        return (
          <Section key={group.id} tone="muted" title={group.label} align="center">
            <Container>
              <ul className="tools-card-grid">
                {tools.map((tool) => (
                  <li key={tool.id}>
                    <Link href={tool.href(locale)} className="tools-card" prefetch={false}>
                      <ToolIcon tool={tool} />
                      <h2 className="tools-card-title">{tool.labels[locale].title}</h2>
                      <p className="tools-card-text">{tool.labels[locale].short}</p>
                      <span className="tools-card-cta">{locale === "en" ? "Open tool" : "לכלי"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        );
      })}

      <Section tone="white" title={copy.ctaTitle} align="center" narrow>
        <p className="tools-hub-cta-body">{copy.ctaBody}</p>
        <Button href={copy.ctaHref} variant="primary">
          {copy.ctaButton}
        </Button>
      </Section>
    </article>
  );
}