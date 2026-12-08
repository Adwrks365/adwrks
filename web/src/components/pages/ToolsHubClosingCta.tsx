import Link from "next/link";
import { Container } from "@/components/ui/Container";
import type { ToolsHubPageContent } from "@/lib/tools/hub-content";

type Props = {
  content: Pick<
    ToolsHubPageContent,
    | "ctaEyebrow"
    | "ctaTitle"
    | "ctaBody"
    | "ctaMicroCopy"
    | "ctaPrimaryLabel"
    | "ctaPrimaryHref"
    | "ctaSecondaryLabel"
    | "ctaSecondaryHref"
  >;
};

/** Hub-only closing CTA — stronger hierarchy and footer separation than generic tool CTA band. */
export function ToolsHubClosingCta({ content }: Props) {
  return (
    <>
      <section className="tools-hub-closing" aria-labelledby="tools-hub-closing-title">
        <div className="tools-hub-closing-topfade" aria-hidden="true" />
        <Container>
          <div className="tools-hub-closing-panel">
            <p className="tools-hub-closing-eyebrow">{content.ctaEyebrow}</p>
            <h2 id="tools-hub-closing-title" className="tools-hub-closing-title">
              {content.ctaTitle}
            </h2>
            <p className="tools-hub-closing-body">{content.ctaBody}</p>
            <div className="tools-hub-closing-actions">
              <Link
                href={content.ctaPrimaryHref}
                className="btn btn-primary btn-lg tools-hub-closing-btn tools-hub-closing-btn--primary"
                prefetch={false}
              >
                {content.ctaPrimaryLabel}
              </Link>
              <Link
                href={content.ctaSecondaryHref}
                className="btn btn-lg tools-hub-closing-btn tools-hub-closing-btn--secondary"
                prefetch={false}
              >
                {content.ctaSecondaryLabel}
              </Link>
            </div>
            <p className="tools-hub-closing-micro">{content.ctaMicroCopy}</p>
          </div>
        </Container>
      </section>
      <div className="tools-hub-before-footer" aria-hidden="true" />
    </>
  );
}