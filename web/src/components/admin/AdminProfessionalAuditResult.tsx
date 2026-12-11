"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { adminGet } from "./admin-fetch";
import { AdminPageHeader } from "./AdminPageHeader";
import {
  ProfessionalAuditResultPanels,
  type ResultViewModel,
} from "./professional-audit/ProfessionalAuditResultPanels";
import type { ProfessionalModuleResult } from "@/lib/professional-audit/types";

type RunRow = {
  check_id: string;
  website_url: string;
  lead_id?: string | null;
  status: string;
  data_lane?: string;
  created_at: string;
  completed_at: string | null;
  cost_micros?: number;
  result_json: {
    input?: { businessName?: string; websiteUrl?: string; market?: { language?: string } };
    startedAt?: string;
    finishedAt?: string;
    report?: {
      executiveSummary?: string;
      findings?: string[];
      modules?: ProfessionalModuleResult[];
      isMockData?: boolean;
      costEstimateUsd?: number;
      costActualUsd?: number;
    };
    modules?: ProfessionalModuleResult[];
  } | null;
};

function toViewModel(run: RunRow): ResultViewModel {
  const raw = run.result_json;
  const report = raw?.report;
  const modules = report?.modules ?? raw?.modules ?? [];
  const liveAny = modules.some((m) => m.dataSourceLabel === "live");
  return {
    websiteUrl: run.website_url,
    businessName: raw?.input?.businessName,
    createdAt: raw?.startedAt ?? run.created_at,
    finishedAt: raw?.finishedAt ?? run.completed_at ?? undefined,
    status: run.status,
    dataLane: run.data_lane,
    modules,
    executiveSummary: report?.executiveSummary,
    findings: report?.findings,
    costEstimateUsd: report?.costEstimateUsd ?? raw?.report?.costEstimateUsd,
    costActualUsd:
      report?.costActualUsd ??
      (run.cost_micros != null ? run.cost_micros / 1_000_000 : undefined),
    isMockData: report?.isMockData ?? (!liveAny && modules.length > 0),
    reportLanguage: raw?.input?.market?.language === "en" ? "en" : "he",
  };
}

export function AdminProfessionalAuditResult({ checkId }: { checkId: string }) {
  const router = useRouter();
  const [run, setRun] = useState<RunRow | null>(null);
  const [leadEmail, setLeadEmail] = useState<string | undefined>();
  const [leadPhone, setLeadPhone] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [continuing, setContinuing] = useState(false);

  const reload = async () => {
    const res = await adminGet<{ run: RunRow }>(
      `/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/`,
    );
    if (res.ok) setRun(res.data.run);
  };

  useEffect(() => {
    (async () => {
      await reload();
      setLoading(false);
    })();
  }, [checkId]);

  useEffect(() => {
    const leadId = run?.lead_id?.trim();
    if (!leadId) {
      setLeadEmail(undefined);
      setLeadPhone(undefined);
      return;
    }
    (async () => {
      const res = await adminGet<{ lead: { email?: string | null; phone?: string | null } }>(
        `/api/admin/leads/${encodeURIComponent(leadId)}/`,
      );
      if (res.ok) {
        setLeadEmail(res.data.lead.email?.trim() || undefined);
        setLeadPhone(res.data.lead.phone?.trim() || undefined);
      }
    })();
  }, [run?.lead_id]);

  const continueRun = async () => {
    setContinuing(true);
    try {
      let done = false;
      while (!done) {
        const adv = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/advance/`, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
          body: JSON.stringify({ pagespeedStrategies: ["mobile", "desktop"] }),
        });
        if (adv.status === 409) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        const json = (await adv.json()) as { ok?: boolean; done?: boolean };
        if (!adv.ok || !json.ok) break;
        done = Boolean(json.done);
      }
      await reload();
    } finally {
      setContinuing(false);
    }
  };

  if (loading) return <p className="admin-muted">טוען תוצאות…</p>;
  if (!run) return <p className="admin-muted">לא נמצאה בדיקה.</p>;

  return (
    <div>
      <AdminPageHeader title="תוצאות בדיקה מקצועית" subtitle={run.website_url} />
      <ProfessionalAuditResultPanels
        model={{
          ...toViewModel(run),
          checkId: run.check_id,
          leadEmail,
          leadPhone,
          presentedAt: new Date().toISOString(),
        }}
      />
      {run.status === "pending" || run.status === "running" ? (
        <p style={{ marginTop: "1rem", display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
          <button type="button" className="admin-btn admin-btn--secondary" disabled={continuing} onClick={() => void continueRun()}>
            {continuing ? "ממשיך הרצה…" : "המשך הרצה (מודולים שנותרו)"}
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            disabled={continuing}
            onClick={async () => {
              await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/cancel/`, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
                body: "{}",
              });
              await reload();
            }}
          >
            ביטול מודולים שנותרו
          </button>
          <span className="admin-muted">ההרצה תלויה בדפדפן — אין job ברקע. אם עצרתם באמצע, מצב «מושהית».</span>
        </p>
      ) : null}
      <p style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <button
          type="button"
          className="admin-btn admin-btn--ghost"
          onClick={() => {
            if (
              window.confirm(
                "לפתוח טופס בדיקה חדשה? הרצה נוספת תדרוש אישור מחודש ואין להריץ שוב את אותה בדיקה.",
              )
            ) {
              router.push("/admin/professional-audit/?new=1");
            }
          }}
        >
          בדיקה חדשה
        </button>
        <Link href="/admin/history/" className="admin-btn admin-btn--ghost">
          היסטוריה
        </Link>
      </p>
    </div>
  );
}