import Link from "next/link";
import { Container } from "@/components/ui/Container";

type Props = {
  eyebrow: string;
  title: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  micro?: string;
};

export function Wave1ToolClosingCta({
  eyebrow,
  title,
  body,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  micro,
}: Props) {
  return (
    <>
      <div className="tools-wave1-before-footer" aria-hidden="true" />
      <section className="tools-wave1-closing" aria-labelledby="wave1-tool-closing-title">
        <Container>
          <div className="tools-wave1-closing-inner">
            <p className="tools-wave1-closing-eyebrow">{eyebrow}</p>
            <h2 id="wave1-tool-closing-title" className="tools-wave1-closing-title">
              {title}
            </h2>
            <p className="tools-wave1-closing-body">{body}</p>
            <div className="tools-wave1-closing-actions">
              <Link
                href={primaryHref}
                className="btn btn-primary btn-lg tools-hub-closing-btn tools-hub-closing-btn--primary"
                prefetch={false}
              >
                {primaryLabel}
              </Link>
              <Link
                href={secondaryHref}
                className="btn btn-lg tools-hub-closing-btn tools-hub-closing-btn--secondary"
                prefetch={false}
              >
                {secondaryLabel}
              </Link>
            </div>
            {micro ? <p className="tools-hub-closing-micro">{micro}</p> : null}
          </div>
        </Container>
      </section>
    </>
  );
}