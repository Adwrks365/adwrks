import Image from "next/image";

type Props = {
  compact?: boolean;
};

export function AdminLogo({ compact }: Props) {
  return (
    <div className={`admin-brand-logo${compact ? " admin-brand-logo--compact" : ""}`}>
      <Image
        src="/wp-content/uploads/adwrks-logo.png"
        alt="ADWRKS 365"
        width={compact ? 120 : 148}
        height={compact ? 36 : 44}
        priority
        className="admin-brand-logo__img"
      />
    </div>
  );
}