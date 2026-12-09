import {
  SiteCheckIconChart,
  SiteCheckIconGauge,
  SiteCheckIconLayout,
  SiteCheckIconSearch,
  SiteCheckIconSpark,
  SiteCheckIconTarget,
} from "@/components/tools/SiteCheckIcons";
import type { ComponentType } from "react";
import type { PublicToolDefinition, ToolCategoryId } from "@/lib/tools/catalog";

type IconProps = { className?: string };

export function PublicToolIcon({
  tool,
  className = "site-check-marketing-card-icon-svg",
}: {
  tool: Pick<PublicToolDefinition, "icon">;
  className?: string;
}) {
  switch (tool.icon) {
    case "visibility":
      return <SiteCheckIconSearch className={className} />;
    case "gauge":
      return <SiteCheckIconGauge className={className} />;
    case "roi":
    case "roas":
    case "cpl":
    case "budget":
      return <SiteCheckIconChart className={className} />;
    case "website":
    case "leads":
      return <SiteCheckIconLayout className={className} />;
    case "tags":
      return <SiteCheckIconTarget className={className} />;
    case "seo":
    case "rank":
      return <SiteCheckIconTarget className={className} />;
    default:
      return <SiteCheckIconSpark className={className} />;
  }
}

export function ToolCategoryIcon({
  category,
  className = "site-check-marketing-card-icon-svg",
}: {
  category: ToolCategoryId;
  className?: string;
}) {
  const map: Record<ToolCategoryId, ComponentType<IconProps>> = {
    visibility: SiteCheckIconSearch,
    website: SiteCheckIconLayout,
    calculators: SiteCheckIconChart,
  };
  const Icon = map[category];
  return <Icon className={className} />;
}