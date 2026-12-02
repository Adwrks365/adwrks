export type PilotIconName =
  | "ads"
  | "seo"
  | "ai"
  | "social"
  | "web"
  | "analytics"
  | "strategy"
  | "support"
  | "pricing"
  | "transparency"
  | "suite"
  | "flex"
  | "target"
  | "headset"
  | "wallet"
  | "chart"
  | "layers"
  | "calendar"
  | "local"
  | "company"
  | "store"
  | "pro"
  | "new"
  | "growth"
  | "discover"
  | "plan"
  | "launch"
  | "optimize"
  | "map";

type PilotIconProps = {
  name: PilotIconName;
  className?: string;
};

export function PilotIcon({ name, className = "" }: PilotIconProps) {
  const common = {
    className: `loc-pilot-icon ${className}`.trim(),
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (name) {
    case "ads":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
      );
    case "seo":
      return (
        <svg {...common}>
          <path d="M4 14l4-4 4 4 6-8" />
          <path d="M4 20h16" />
        </svg>
      );
    case "ai":
      return (
        <svg {...common}>
          <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      );
    case "social":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M8 21h8M12 5v4" />
        </svg>
      );
    case "web":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M9 4v16" />
        </svg>
      );
    case "analytics":
      return (
        <svg {...common}>
          <path d="M4 20V9M10 20V5M16 20v-6M22 20H2" />
        </svg>
      );
    case "strategy":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h10M4 18h6" />
          <circle cx="19" cy="18" r="2" />
        </svg>
      );
    case "support":
      return (
        <svg {...common}>
          <path d="M17 18a5 5 0 10-10 0" />
          <path d="M12 14v4M9 21h6" />
        </svg>
      );
    case "pricing":
      return (
        <svg {...common}>
          <path d="M12 3v18M8 7h8a3 3 0 010 6H8a3 3 0 000 6h8" />
        </svg>
      );
    case "transparency":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4l3 2" />
        </svg>
      );
    case "suite":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="7" height="7" rx="1" />
          <rect x="14" y="4" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case "flex":
      return (
        <svg {...common}>
          <path d="M7 7h10v10H7zM4 4h4M16 16h4" />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "headset":
      return (
        <svg {...common}>
          <path d="M4 14v-2a8 8 0 0116 0v2" />
          <path d="M4 14a2 2 0 004 0v-3H4v3zM20 14a2 2 0 01-4 0v-3h4v3z" />
          <path d="M12 19v2" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...common}>
          <path d="M4 7a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" />
          <path d="M16 12h4v2h-4a1.5 1.5 0 010-3z" />
          <path d="M4 10h16" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M4 20V9M10 20V5M16 20v-6M22 20H2" />
        </svg>
      );
    case "layers":
      return (
        <svg {...common}>
          <path d="M12 3l8 4.5-8 4.5-8-4.5L12 3z" />
          <path d="M4 12l8 4.5 8-4.5" />
          <path d="M4 16.5l8 4.5 8-4.5" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="16" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M4 10h16" />
          <path d="M9 14h2M13 14h2" />
        </svg>
      );
    case "local":
      return (
        <svg {...common}>
          <path d="M12 21s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" />
          <circle cx="12" cy="11" r="2.5" />
        </svg>
      );
    case "company":
      return (
        <svg {...common}>
          <rect x="4" y="8" width="16" height="13" rx="1" />
          <path d="M9 8V5h6v3M9 14h.01M15 14h.01M9 18h.01M15 18h.01" />
        </svg>
      );
    case "store":
      return (
        <svg {...common}>
          <path d="M6 6h15l-1.5 9H7.5L6 6z" />
          <circle cx="9" cy="19" r="1.5" />
          <circle cx="17" cy="19" r="1.5" />
        </svg>
      );
    case "pro":
      return (
        <svg {...common}>
          <path d="M12 3l2.2 6.8H21l-5.5 4 2.1 6.7L12 16.5 6.4 20.5l2.1-6.7L3 9.8h6.8L12 3z" />
        </svg>
      );
    case "new":
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case "growth":
      return (
        <svg {...common}>
          <path d="M3 18h18M7 16l3-4 3 2 4-6" />
        </svg>
      );
    case "discover":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="M11 8v6M8 11h6" />
        </svg>
      );
    case "plan":
      return (
        <svg {...common}>
          <path d="M5 6h14M5 12h14M5 18h8" />
        </svg>
      );
    case "launch":
      return (
        <svg {...common}>
          <path d="M5 16l4-9 4 5 3-4 3 8H5z" />
        </svg>
      );
    case "optimize":
      return (
        <svg {...common}>
          <path d="M4 20V9M10 20V5M16 20v-6M22 20H2" />
        </svg>
      );
    case "map":
      return (
        <svg {...common}>
          <path d="M9 20l-5-2V6l5 2 6-3 5 2v12l-5-2-6 3z" />
          <path d="M9 6v12M15 3v12" />
        </svg>
      );
  }
}