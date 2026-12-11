"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { adminGet } from "./admin-fetch";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminEmptyState } from "./AdminEmptyState";
import { useAdminWorkspace } from "./AdminWorkspaceProvider";
import { AdminLeadPicker } from "./professional-audit/AdminLeadPicker";
import { ModuleIcon } from "./professional-audit/ModuleIcons";
import {
  labelModuleAvailability,
  labelProfessionalModule,
} from "@/lib/professional-audit/display-labels";
import {
  GOOGLE_VISIBILITY_DEFAULT_DEPTH,
  GOOGLE_VISIBILITY_MAX_PHRASES,
} from "@/lib/professional-audit/google-visibility-config";
import { suggestGoogleKeywords } from "@/lib/professional-audit/suggest-google-keywords";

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
  allModulesFreeOfApiCost?: boolean;
  selectedModuleCount?: number;
  modules: ModuleCard["estimate"][];
};

type OpsStatus = {
  globalPaidAllowed: boolean;
  serpCacheTtlHours: number;
  firstRunGuardEnabled: boolean;
  moduleActivation: {
    google_visibility: { enabled: boolean; envKey: string | null };
    ai_visibility: { enabled: boolean; envKey: string | null };
  };
  providerPreflight:
    | {
        ok: true;
        balanceUsd: number;
        lowBalanceWarning: boolean;
        reserveUsd: number;
        balanceAfterRunUsd: number;
      }
    | { ok: false; messageHe: string }
    | null;
};

type ProgressState = {
  total: number;
  completedCount: number;
  runningLabel: string | null;
  elapsedSec: number;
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
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const [googleKeywordsText, setGoogleKeywordsText] = useState("");
  const [googleDepth, setGoogleDepth] = useState(GOOGLE_VISIBILITY_DEFAULT_DEPTH);
  const [googleDevice, setGoogleDevice] = useState<"mobile" | "desktop">("mobile");
  const [googleForceRefresh, setGoogleForceRefresh] = useState(false);
  const [opsStatus, setOpsStatus] = useState<OpsStatus | null>(null);
  const [suggestedKeywords, setSuggestedKeywords] = useState<string[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const STORAGE_KEY = "adwrks-professional-audit-active";

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored && !lastCheckId) setLastCheckId(stored);
  }, [lastCheckId]);

  const advanceLoop = async (
    checkId: string,
    moduleOrder: string[],
  ): Promise<{ ok: boolean; finishedAll: boolean }> => {
    const started = Date.now();
    let done = false;
    let completed = 0;
    let failed = false;
    while (!done) {
      const pendingId = moduleOrder[completed];
      const runningLabel = pendingId ? labelProfessionalModule(pendingId) : "מודול";
      setProgress({
        total: moduleOrder.length,
        completedCount: completed,
        runningLabel,
        elapsedSec: Math.round((Date.now() - started) / 1000),
      });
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
      const advJson = (await adv.json()) as {
        ok?: boolean;
        done?: boolean;
        module?: { moduleId: string };
        progress?: { total: number; completedCount: number };
      };
      if (!adv.ok || !advJson.ok) {
        pushToast("מודול נכשל או נעצר — ניתן לפתוח מההיסטוריה ולהמשיך.", "error");
        failed = true;
        break;
      }
      completed = advJson.progress?.completedCount ?? completed + 1;
      setProgress({
        total: advJson.progress?.total ?? moduleOrder.length,
        completedCount: completed,
        runningLabel: advJson.module?.moduleId
          ? labelProfessionalModule(advJson.module.moduleId)
          : runningLabel,
        elapsedSec: Math.round((Date.now() - started) / 1000),
      });
      done = Boolean(advJson.done);
    }
    setProgress((p) =>
      p
        ? {
            ...p,
            completedCount: p.total,
            runningLabel: null,
            elapsedSec: Math.round((Date.now() - started) / 1000),
          }
        : null,
    );
    return { ok: !failed, finishedAll: done && !failed };
  };

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem("adwrks-professional-audit-idem");
      setLastCheckId(null);
    }
  }, [searchParams, STORAGE_KEY]);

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

  const approvedGoogleKeywords = useMemo(() => {
    return googleKeywordsText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, GOOGLE_VISIBILITY_MAX_PHRASES);
  }, [googleKeywordsText]);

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
        body: JSON.stringify({
          moduleIds: [...selected],
          locationLabel,
          market: { countryCode: "IL", language },
          googleVisibility: selected.has("google_visibility")
            ? {
                approvedKeywords: approvedGoogleKeywords,
                depth: googleDepth,
                devices: [googleDevice],
                forceRefresh: googleForceRefresh,
              }
            : undefined,
        }),
      });
      const json = (await estRes.json()) as { ok?: boolean; estimate?: Estimate; ops?: OpsStatus };
      if (!estRes.ok || !json.ok) {
        pushToast("לא ניתן לחשב אומדן.", "error");
        setEstimate(null);
        return;
      }
      setEstimate(json.estimate ?? null);
      setOpsStatus(json.ops ?? null);
    } finally {
      setEstimating(false);
    }
  }, [
    selected,
    pushToast,
    approvedGoogleKeywords,
    googleDepth,
    googleDevice,
    googleForceRefresh,
    locationLabel,
    language,
  ]);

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
    if (running || redirecting) return;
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
          googleVisibility: selected.has("google_visibility")
            ? {
                approvedKeywords: approvedGoogleKeywords,
                depth: googleDepth,
                devices: [googleDevice],
                searchLanguageCode: language === "en" ? "en" : "he",
                countryCode: "IL",
                forceRefresh: googleForceRefresh,
              }
            : undefined,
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
      const loop = await advanceLoop(checkId, [...selected]);
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem("adwrks-professional-audit-idem");
      setProgress(null);

      const runRes = await adminGet<{
        run: {
          status: string;
          result_json?: { report?: { modules?: { moduleId: string; status: string }[] } };
        };
      }>(`/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/`);

      const runStatus = runRes.ok ? runRes.data.run.status : "completed";
      const mods = runRes.ok ? (runRes.data.run.result_json?.report?.modules ?? []) : [];
      const incomplete = mods.filter((m) => m.status === "failed" || m.status === "blocked_by_budget");
      const isPartial = runStatus === "partial" || !loop.finishedAll || incomplete.length > 0;

      if (isPartial) {
        const detail =
          incomplete.length > 0
            ? `לא הושלם: ${incomplete.map((m) => labelProfessionalModule(m.moduleId)).join(", ")}`
            : "חלק מהמודולים לא הושלמו";
        pushToast(`הבדיקה הושלמה חלקית — ${detail}. התוצאות נשמרו בהיסטוריה.`, "error");
      } else {
        pushToast("הבדיקה הושלמה בהצלחה. התוצאות נשמרו בהיסטוריה.", "success");
      }

      setRedirecting(true);
      router.push(`/admin/professional-audit/${checkId}/`);
      return;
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
          <AdminLeadPicker value={leadId} onChange={setLeadId} disabled={running} />
        </div>
      </section>

      {selected.has("google_visibility") ? (
        <section className="admin-card admin-card--padded">
          <h2 className="admin-card-title">נראות בגוגל (DataForSEO)</h2>
          <p className="admin-muted">
            הזינו ביטויי חיפוש מאושרים (עד {GOOGLE_VISIBILITY_MAX_PHRASES}, שורה לכל ביטוי). אין הרצה לביטויים שלא אושרו
            כאן. המודול חסום בפרודקשן עד אישור ספק בתשלום. עיר/אזור בשדה למעלה — מזוהה אוטומטית לערי ישראל הנתמכות
            ב-DataForSEO כשיש התאמה; אחרת חיפוש ברמת מדינה.
          </p>
          <div className="admin-actions-row">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={() => {
                const s = suggestGoogleKeywords({
                  businessName,
                  vertical,
                  locationLabel,
                  websiteUrl,
                });
                setSuggestedKeywords(s);
              }}
            >
              הצעת ביטויים (מקומי)
            </button>
          </div>
          {suggestedKeywords.length > 0 ? (
            <ul className="admin-muted">
              {suggestedKeywords.map((k) => (
                <li key={k}>
                  {k}{" "}
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost"
                    onClick={() =>
                      setGoogleKeywordsText((prev) => (prev.trim() ? `${prev.trim()}\n${k}` : k))
                    }
                  >
                    הוסף
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <label className="admin-field">
            <span>ביטויים מאושרים</span>
            <textarea
              className="admin-input"
              rows={5}
              value={googleKeywordsText}
              onChange={(e) => setGoogleKeywordsText(e.target.value)}
              placeholder="ביטוי אחד בכל שורה"
            />
          </label>
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>עומק תוצאות (10–100)</span>
              <input
                className="admin-input"
                type="number"
                min={10}
                max={100}
                value={googleDepth}
                onChange={(e) => setGoogleDepth(Number(e.target.value) || GOOGLE_VISIBILITY_DEFAULT_DEPTH)}
              />
            </label>
            <label className="admin-field">
              <span>מכשיר</span>
              <select
                className="admin-input"
                value={googleDevice}
                onChange={(e) => setGoogleDevice(e.target.value as "mobile" | "desktop")}
              >
                <option value="mobile">Mobile</option>
                <option value="desktop">Desktop</option>
              </select>
            </label>
          </div>
          <label className="admin-checkbox">
            <input
              type="checkbox"
              checked={googleForceRefresh}
              onChange={(e) => setGoogleForceRefresh(e.target.checked)}
            />
            <span>רענון SERP — דלג על מטמון מקצועי (עלות ספק מחדש, בכפוף לתקציב)</span>
          </label>
        </section>
      ) : null}

      <section className="admin-card admin-card--padded">
        <div className="admin-card-title-row">
          <h2 className="admin-card-title">מודולים</h2>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={() => {
              const free = modules.filter(
                (m) => m.estimate.availability === "available" || m.estimate.availability === "mock_only",
              );
              setSelected(new Set(free.map((m) => m.moduleId)));
              setEstimate(null);
              setApproved(false);
            }}
          >
            בחר כל החינמיים הזמינים
          </button>
        </div>
        {modules.length === 0 ? (
          <AdminEmptyState title="אין מודולים" description="לא נטענו הגדרות מודול." />
        ) : (
          <ul className="admin-module-grid">
            {modules.map((m) => {
              const on = selected.has(m.moduleId);
              const avail = m.estimate.availability;
              const disabled =
                avail === "coming_soon" ||
                avail === "provider_config_missing" ||
                (avail === "blocked_provider" && m.estimate.costUsdMax > 0);
              const isPaid = m.estimate.costUsdMax > 0;
              const priceTag = isPaid
                ? `עלות API משוערת ~$${m.estimate.costUsdTypical.toFixed(2)}`
                : "ללא חיוב API";
              return (
                <li key={m.moduleId}>
                  <button
                    type="button"
                    className={`admin-module-card${on ? " is-selected" : ""}${disabled ? " is-disabled" : ""}`}
                    disabled={disabled}
                    onClick={() => !disabled && toggleModule(m.moduleId)}
                  >
                    <div className="admin-module-card__head">
                      <span className="admin-module-card__icon">
                        <ModuleIcon moduleId={m.moduleId} />
                      </span>
                      <strong>{m.displayNameHe}</strong>
                      <span className={`admin-module-card__check${on ? " is-on" : ""}`} aria-hidden>
                        {on ? "✓" : ""}
                      </span>
                    </div>
                    <p className="admin-muted admin-module-card__blurb">{m.descriptionHe}</p>
                    <p className="admin-module-meta">
                      <span className={isPaid ? "admin-tag admin-tag--warn" : "admin-tag admin-tag--ok"}>
                        {priceTag}
                      </span>{" "}
                      · {labelModuleAvailability(avail, m.moduleId)}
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
          <h2 className="admin-card-title">אומדן עלות (הצעה בלבד)</h2>
          <ul className="admin-kpi-row">
            <li>מודולים שנבחרו: {estimate.selectedModuleCount ?? selected.size}</li>
            <li>עלות משוערת: ${estimate.totalUsdTypical.toFixed(4)}</li>
            <li>עלות מרבית (ריזרב): ${estimate.totalUsdMax.toFixed(4)}</li>
            <li>תקציב יומי (מוצע): ${estimate.dailyBudgetUsdRemaining.toFixed(2)} נותר</li>
            <li>תקציב חודשי (מוצע): ${estimate.monthlyBudgetUsdRemaining.toFixed(2)} נותר</li>
            <li>תקרה לבדיקה (מוצע): ${estimate.perRunCapUsd.toFixed(2)}</li>
          </ul>
          {opsStatus ? (
            <ul className="admin-muted admin-kpi-row">
              <li>
                הפעלת ספק גלובלית: {opsStatus.globalPaidAllowed ? "מאושרת" : "חסומה"}
              </li>
              <li>
                Google Visibility בתשלום:{" "}
                {opsStatus.moduleActivation.google_visibility.enabled ? "מאושר" : "חסום בשרת"}
              </li>
              <li>מטמון SERP מקצועי: TTL {opsStatus.serpCacheTtlHours} שעות</li>
              {opsStatus.firstRunGuardEnabled ? <li>מגבלת בדיקה ראשונה: פעילה (1 ביטוי, עומק 20)</li> : null}
              {opsStatus.providerPreflight?.ok === true ? (
                <li>
                  יתרת DataForSEO: ${opsStatus.providerPreflight.balanceUsd.toFixed(2)}
                  {opsStatus.providerPreflight.lowBalanceWarning ? " · התראה: יתרה נמוכה" : ""}
                  {" · "}אחרי בדיקה (אומדן): ~${opsStatus.providerPreflight.balanceAfterRunUsd.toFixed(2)}
                </li>
              ) : opsStatus.providerPreflight?.ok === false ? (
                <li>יתרת ספק: {opsStatus.providerPreflight.messageHe}</li>
              ) : null}
            </ul>
          ) : null}
          {estimate.allModulesFreeOfApiCost ? (
            <p className="admin-callout admin-callout--ok">הבדיקה אינה כרוכה בעלות API.</p>
          ) : (
            <p className="admin-muted">
              מודולים בתשלום דורשים אישור תקציב נפרד. תקרות תקציב במערכת הן הצעה ולא התחייבות.
            </p>
          )}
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
          disabled={
            !canRun ||
            running ||
            redirecting ||
            selected.size === 0 ||
            !websiteUrl.trim() ||
            !approved ||
            (selected.has("google_visibility") && approvedGoogleKeywords.length === 0)
          }
          onClick={() => void runAudit()}
        >
          {running ? "מריץ בדיקה…" : redirecting ? "מעביר לתוצאות…" : "ביצוע בדיקה"}
        </button>
        {lastCheckId && !running && !redirecting ? (
          <Link className="admin-btn admin-btn--secondary" href={`/admin/professional-audit/${lastCheckId}/`}>
            צפייה בתוצאות אחרונות
          </Link>
        ) : null}
        <Link className="admin-btn admin-btn--ghost" href="/admin/history/">
          היסטוריית בדיקות
        </Link>
      </div>
      {estimating ? <p className="admin-muted">מחשב אומדן…</p> : null}
      {progress ? (
        <section className="admin-card admin-card--padded admin-audit-progress">
          <h2 className="admin-card-title">התקדמות בדיקה</h2>
          <p>
            {progress.runningLabel && progress.completedCount < progress.total
              ? `בודק כעת: ${progress.runningLabel}`
              : "מסיים…"}
          </p>
          <p className="admin-muted">
            הושלמו {progress.completedCount} מתוך {progress.total} מודולים · זמן שחלף {progress.elapsedSec} שניות
          </p>
          <div className="admin-audit-progress__bar" aria-hidden>
            <span
              style={{
                width: `${progress.total ? Math.round((progress.completedCount / progress.total) * 100) : 0}%`,
              }}
            />
          </div>
        </section>
      ) : null}
    </div>
  );
}