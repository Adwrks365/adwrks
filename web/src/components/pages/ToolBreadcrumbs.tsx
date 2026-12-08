import Link from "next/link";

type Crumb = { label: string; href: string };

type ToolBreadcrumbsProps = {
  items: Crumb[];
  dir: "rtl" | "ltr";
};

export function ToolBreadcrumbs({ items, dir }: ToolBreadcrumbsProps) {
  return (
    <nav className="article-breadcrumbs tools-breadcrumbs" aria-label={dir === "ltr" ? "Breadcrumb" : "מיקום בעמוד"} dir={dir}>
      <ol className="article-breadcrumbs-list">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.href} className="article-breadcrumbs-item">
              {last ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href} prefetch={false}>
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}