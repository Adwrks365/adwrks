import type { SiteKind } from "@/lib/site-check/site-kind";
import type { ScoreBreakdownLine, ScoreConfidence } from "./score";

export type LeadChannelId =
  | "tel"
  | "whatsapp"
  | "email"
  | "form"
  | "contact_page"
  | "cta"
  | "purchase_path";

export type LeadFinding = {
  id: string;
  tone: "positive" | "issue" | "info";
  titleHe: string;
  titleEn: string;
  detailHe: string;
  detailEn: string;
};

export type LeadReadinessScanResult =
  | {
      ok: true;
      inputUrl: string;
      normalizedUrl: string;
      finalUrl: string;
      siteKind: SiteKind;
      scannedPages: number;
      channels: LeadChannelId[];
      positives: LeadFinding[];
      issues: LeadFinding[];
      recommendations: LeadFinding[];
      unverifiedChecks: LeadFinding[];
      scannedPageUrls: string[];
      readinessScore: number | null;
      scoreBreakdown: ScoreBreakdownLine[];
      scoreMaxReachable: number;
      scoreConfidence: ScoreConfidence;
      scoreFormulaHe: string;
      scoreFormulaEn: string;
      limitationsHe: string[];
      limitationsEn: string[];
    }
  | {
      ok: false;
      reason: string;
      normalizedUrl?: string;
      finalUrl?: string;
      httpStatus?: number;
    };