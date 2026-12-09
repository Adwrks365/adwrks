type Props = {
  title: string;
  subtitle?: string;
};

export function AdminPageHeader({ title, subtitle }: Props) {
  return (
    <header className="admin-page-header">
      <h1 className="admin-h1">{title}</h1>
      {subtitle ? <p className="admin-lead">{subtitle}</p> : null}
    </header>
  );
}