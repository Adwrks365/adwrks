type Props = {
  text: string;
};

export function SiteCheckAutomatedDisclaimer({ text }: Props) {
  return (
    <p className="site-check-automated-disclaimer" role="note">
      <span className="site-check-automated-disclaimer-icon" aria-hidden="true">
        ℹ
      </span>
      <span dir="auto">{text}</span>
    </p>
  );
}