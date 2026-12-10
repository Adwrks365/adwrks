"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { adminGet } from "./admin-fetch";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminEmptyState } from "./AdminEmptyState";
import { useAdminWorkspace } from "./AdminWorkspaceProvider";

type ModuleCard = {
  moduleId: string;
  displayNameHe: string;
  descriptionHe: string;
  estimate: {
    provider: string;
    costUsdTypical: number;
    costUsdMax: number;
    availability: string;
    cacheEligible: boolean;
  };
};

type Estimate = {
  totalUsdTypical: number;
  totalUsdMax: number;
  dailyBudgetUsdRemaining: number;
  monthlyBudgetUsdRemaining: number;
  perRunCapUsd: number;
  requiresExplicitApproval: boolean;
  paidProvidersReady: boolean;
  modules: ModuleCard["estimate"][];
};

export function AdminProfessionalAudit({ canRun }: { canRun: boolean }) {
  const { pushToast } = useAdminWorkspace();
  const [modules, setModules] = useState<ModuleCard[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [vertical, setVertical] = useState("");
  const [leadId, setLeadId] = useState("");
  const [language, setLanguage] = useState<"he" | "en">("he");
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [loading, setLoading] = useState(true);
  const [estimating, setEstimating] = useState(false);
  const [running, setRunning] = useState(false);
  const [approved, setApproved] = useState(false);
  const [lastCheckId, setLastCheckId] = useState<string | null>(null);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const STORAGE_KEY = "adwrks-professional-audit-active";

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored && !lastCheckId) setLastCheckId(stored);
  }, [lastCheckId]);

  const advanceLoop = async (checkId: string) => {
    let done = false;
    while (!done) {
      setProgressLabel("מריץ מודול…");
      const adv = await fetch(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/advance/`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({ pagespeedStrategies: ["mobile", "desktop"] }),
      });
      if (adv.status === 409) {
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      const advJson = (await adv.json()) as { ok?: boolean; done?: boolean; module?: { moduleId: string } };
      if (!adv.ok || !advJson.ok) {
        pushToast("מודול נכשל או נעצר — ניתן לפתוח מההיסטוריה ולהמשיך.", "error");
        break;
      }
      setProgressLabel(advJson.module ? `הושלם: ${advJson.module.moduleId}` : null);
      done = Boolean(advJson.done);
    }
  };

  useEffect(() => {
    const qLead = searchParams.get("leadId");
    const qUrl = searchParams.get("websiteUrl");
    if (qLead && !leadId) setLeadId(qLead);
    if (qUrl && !websiteUrl) setWebsiteUrl(qUrl);
  }, [searchParams, leadId, websiteUrl]);

  useEffect(() => {
    (async () => {
      const res = await adminGet<{ modules: ModuleCard[] }>("/api/admin/professional-audit/modules/");
      if (res.ok) setModules(res.data.modules ?? []);
      setLoading(false);
    })();
  }, []);

  const toggleModule = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setEstimate(null);
    setApproved(false);
  };

  const refreshEstimate = useCallback(async () => {
    if (selected.size === 0) {
      setEstimate(null);
      return;
    }
    setEstimating(true);
    try {
      const estRes = await fetch("/api/admin/professional-audit/estimate/", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleIds: [...selected] }),
      });
      const json = (await estRes.json()) as { ok?: boolean; estimate?: Estimate };
      if (!estRes.ok || !json.ok) {
        pushToast("לא ניתן לחשב אומדן.", "error");
        setEstimate(null);
        return;
      }
      setEstimate(json.estimate ?? null);
    } finally {
      setEstimating(false);
    }
  }, [selected, pushToast]);

  useEffect(() => {
    void refreshEstimate();
  }, [refreshEstimate]);

  const runAudit = async () => {
    if (!canRun) {
      pushToast("רק Admin יכול להריץ בדיקה מקצועית.", "error");
      return;
    }
    if (!approved) {
      pushToast("יש לאשר עלות משוערת לפני הרצה.", "error");
      return;
    }
    setRunning(true);
    const runIdempotencyKey =
      sessionStorage.getItem("adwrks-professional-audit-idem") ||
      (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    sessionStorage.setItem("adwrks-professional-audit-idem", runIdempotencyKey);
    try {
      const res = await fetch("/api/admin/professional-audit/runs/", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", "x-adwrks-admin-action": "1" },
        body: JSON.stringify({
          idempotencyKey: runIdempotencyKey,
          websiteUrl,
          businessName: businessName || undefined,
          locationLabel: locationLabel || undefined,
          vertical: vertical || undefined,
          leadId: leadId || undefined,
          market: { countryCode: "IL", language },
          moduleIds: [...selected],
          approved: true,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; checkId?: string; code?: string };
      if (!res.ok || !json.ok) {
        pushToast("הרצה נכשלה.", "error");
        return;
      }
      const checkId = json.checkId;
      if (!checkId) {
        pushToast("לא התקבל מזהה בדיקה.", "error");
        return;
      }
      sessionStorage.setItem(STORAGE_KEY, checkId);
      await advanceLoop(checkId);
      setLastCheckId(checkId);
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem("adwrks-professional-audit-idem");
      setProgressLabel(null);
      pushToast("הבדיקה הסתיימה.", "success");
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <p className="admin-muted">טוען מודולים…</p>;
  }

  return (
    <div className="admin-professional-audit">
      <AdminPageHeader
        title="בדיקה מקצועית"
        subtitle="כלי פנימי לבעל הסוכנות — הרצה בשלבים (דפדפן פתוח). ללא ספקים בתשלום עד אישור תקציב."
      />

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">פרטי העסק והאתר</h2>
        <div className="admin-form-grid">
          <label className="admin-field">
            <span>כתובת אתר</span>
            <input
              className="admin-input"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.co.il"
              dir="ltr"
            />
          </label>
          <label className="admin-field">
            <span>שם העסק</span>
            <input className="admin-input" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </label>
          <label className="admin-field">
            <span>תחום פעילות</span>
            <input className="admin-input" value={vertical} onChange={(e) => setVertical(e.target.value)} />
          </label>
          <label className="admin-field">
            <span>עיר / אזור</span>
            <input
              className="admin-input"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              placeholder="ישראל"
            />
          </label>
          <label className="admin-field">
            <span>שפת דוח</span>
            <select
              className="admin-input"
              value={language}
              onChange={(e) => setLanguage(e.target.value as "he" | "en")}
            >
              <option value="he">עברית</option>
              <option value="en">English</option>
            </select>
          </label>
          <label className="admin-field">
            <span>שיוך לליד (UUID, אופציונלי)</span>
            <input
              className="admin-input"
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              dir="ltr"
              placeholder="04ee4648-…"
            />
          </label>
        </div>
      </section>

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">מודולים</h2>
        {modules.length === 0 ? (
          <AdminEmptyState title="אין מודולים" description="לא נטענו הגדרות מודול." />
        ) : (
          <ul className="admin-module-grid">
            {modules.map((m) => {
              const on = selected.has(m.moduleId);
              const avail = m.estimate.availability;
              const disabled = avail === "coming_soon";
              return (
                <li key={m.moduleId}>
                  <button
                    type="button"
                    className={`admin-module-card${on ? " is-selected" : ""}${disabled ? " is-disabled" : ""}`}
                    disabled={disabled}
                    onClick={() => !disabled && toggleModule(m.moduleId)}
                  >
                    <strong>{m.displayNameHe}</strong>
                    <p className="admin-muted">{m.descriptionHe}</p>
                    <p className="admin-module-meta">
                      {m.estimate.provider} · ~${m.estimate.costUsdTypical.toFixed(2)} ·{" "}
                      {avail === "blocked_provider" ? "בתשלום — חסום" : avail === "available" ? "חינמי / live" : avail}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {estimate ? (
        <section className="admin-card admin-card--padded">
          <h2 className="admin-card-title">הערכת עלות (לא עלות בפועל)</h2>
          <ul className="admin-kpi-row">
            <li>משוער: ${estimate.totalUsdTypical.toFixed(2)}</li>
            <li>מקסימום: ${estimate.totalUsdMax.toFixed(2)}</li>
            <li>תקרת ריצה (הצעה): ${estimate.perRunCapUsd.toFixed(2)}</li>
            <li>יומי נותר (הצעה): ${estimate.dailyBudgetUsdRemaining.toFixed(2)}</li>
          </ul>
          <label className="admin-checkbox">
            <input type="checkbox" checked={approved} onChange={(e) => setApproved(e.target.checked)} />
            <span>אני מאשר/ת הרצה לפי האומדן (Admin בלבד)</span>
          </label>
        </section>
      ) : null}

      <div className="admin-actions-row">
        <button
          type="button"
          className="admin-btn admin-btn--primary"
          disabled={!canRun || running || selected.size === 0 || !websiteUrl.trim()}
          onClick={() => void runAudit()}
        >
          {running ? "מריץ…" : "ביצוע בדיקה"}
        </button>
        {lastCheckId ? (
          <Link className="admin-btn admin-btn--secondary" href={`/admin/professional-audit/${lastCheckId}/`}>
            צפייה בתוצאות
          </Link>
        ) : null}
        <Link className="admin-btn admin-btn--ghost" href="/admin/history/">
          היסטוריית בדיקות
        </Link>
      </div>
      {estimating ? <p className="admin-muted">מחשב אומדן…</p> : null}
      {progressLabel ? <p className="admin-muted">{progressLabel}</p> : null}
    </div>
  );
}