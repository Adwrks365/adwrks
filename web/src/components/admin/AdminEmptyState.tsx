import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  icon?: "inbox" | "alert" | "settings";
  action?: ReactNode;
};

function EmptyIcon({ variant }: { variant: NonNullable<Props["icon"]> }) {
  const paths: Record<typeof variant, ReactNode> = {
    inbox: (
      <path
        d="M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm2 0 2 5h8l2-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    ),
    alert: (
      <path
        d="M12 8v5m0 3h.01M5.5 19h13L12 5 5.5 19Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 3v2m0 14v2M3 12h2m14 0h2m-2.8-7.8-1.4 1.4M7.2 16.8l-1.4 1.4m0-11.2 1.4 1.4m9.2 9.2 1.4 1.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </>
    ),
  };
  return (
    <span className="admin-empty-state__icon" aria-hidden>
      <svg viewBox="0 0 24 24" width="40" height="40">
        {paths[variant]}
      </svg>
    </span>
  );
}

export function AdminEmptyState({ title, description, icon = "inbox", action }: Props) {
  return (
    <div className="admin-empty-state">
      <EmptyIcon variant={icon} />
      <h2 className="admin-empty-state__title">{title}</h2>
      <p className="admin-empty-state__text">{description}</p>
      {action ? <div className="admin-empty-state__action">{action}</div> : null}
    </div>
  );
}