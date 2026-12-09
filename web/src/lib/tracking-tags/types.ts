export type DetectionStatus = "detected" | "partial" | "not_found" | "unverified";

export type EvidenceKind =
  | "script_src"
  | "inline_script"
  | "noscript"
  | "data_layer"
  | "gtag_call"
  | "html_comment"
  | "meta_tag";

export type TrackingSystemId =
  | "ga4"
  | "gtm"
  | "google_ads"
  | "meta_pixel"
  | "tiktok_pixel"
  | "clarity"
  | "microsoft_uet"
  | "linkedin_insight"
  | "hotjar"
  | "consent_cmp"
  | "insytix";

export type TrackingEvidence = {
  kind: EvidenceKind;
  summary: string;
};

export type TrackingSystemResult = {
  id: TrackingSystemId;
  status: DetectionStatus;
  publicId: string | null;
  evidence: TrackingEvidence[];
  meaningHe: string;
  meaningEn: string;
  tipHe: string;
  tipEn: string;
};

export type TrackingTagsScanResult =
  | {
      ok: true;
      inputUrl: string;
      normalizedUrl: string;
      finalUrl: string;
      scannedPages: number;
      systems: TrackingSystemResult[];
      summaryDetected: number;
      summaryPartial: number;
      summaryUnverified: number;
      summaryNotInScan: number;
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