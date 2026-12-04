import type { BusinessModel, BusinessProfile } from "@/lib/business-visibility/types";

export type Step2ProfilePatch = {
  businessName: string | null;
  businessModel: BusinessModel;
  offerings: string[];
  serviceAreas: string[];
  targetMarket: BusinessProfile["targetMarket"];
};

export function mergeStep2ProfilePatch(base: BusinessProfile, patch: Step2ProfilePatch): BusinessProfile {
  return {
    ...base,
    businessName: patch.businessName,
    businessModel: patch.businessModel,
    offerings: patch.offerings.length > 0 ? patch.offerings : base.offerings,
    serviceAreas: patch.serviceAreas.length > 0 ? patch.serviceAreas : base.serviceAreas,
    targetMarket: patch.targetMarket,
  };
}