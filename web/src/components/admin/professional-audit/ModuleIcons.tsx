import type { ProfessionalAuditModuleId } from "@/lib/professional-audit/types";

const COMMON = { width: 28, height: 28, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6 };

export function ModuleIcon({ moduleId }: { moduleId: string }) {
  switch (moduleId as ProfessionalAuditModuleId) {
    case "technical_seo":
      return (
        <svg {...COMMON} aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
          <path d="M8 11h6M11 8v6" />
        </svg>
      );
    case "tracking_tags":
      return (
        <svg {...COMMON} aria-hidden>
          <path d="M4 7h16v10H4z" />
          <path d="M8 11h8M8 14h5" />
        </svg>
      );
    case "lead_readiness":
      return (
        <svg {...COMMON} aria-hidden>
          <path d="M4 6h16v12H4z" />
          <path d="M8 10h8M8 14h5" />
          <circle cx="17" cy="8" r="2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "pagespeed":
      return (
        <svg {...COMMON} aria-hidden>
          <path d="M13 3L5 14h6l-1 7 8-12h-6l1-6z" />
        </svg>
      );
    case "google_visibility":
      return (
        <svg {...COMMON} aria-hidden>
          <path d="M4 12h16M12 4v16" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case "ai_visibility":
      return (
        <svg {...COMMON} aria-hidden>
          <path d="M12 3a9 9 0 1 0 9 9" />
          <path d="M12 8v5l3 2" />
        </svg>
      );
    default:
      return (
        <svg {...COMMON} aria-hidden>
          <rect x="5" y="5" width="14" height="14" rx="2" />
        </svg>
      );
  }
}