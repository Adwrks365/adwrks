"use client";

import { useMemo, useState } from "react";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import type { ProfessionalModuleResult } from "@/lib/professional-audit/types";

const MODULE_LABELS: Record<string, string> = {
  technical_seo: "SEO טכני",
  pagespeed: "PageSpeed",
  tracking_tags: "תגי מדידה",
  lead_readiness: "מוכנות לידים",
  google_visibility: "נראות בגוגל",
  ai_visibility: "נראות AI",
};

function badge(label: string, tone: "ok" | "warn" | "muted" | "error") {
  const colors = {
    ok: { bg: "#e8f5e9", color: "#2e7d32" },
    warn: { bg: "#fff8e1", color: "#f57f17" },
    muted: { bg: "#f5f5f5", color: "#616161" },
    error: { bg: "#ffebee", color: "#c62828" },
  };
  const c = colors[tone];
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.15rem 0.5rem",
        borderRadius: "4px",
        fontSize: "0.75rem",
        background: c.bg,
        color: c.color,
        marginInlineStart: "0.35rem",
      }}
    >
      {label}
    </span>
  );
}

function dataSourceTone(label?: string): "ok" | "warn" | "muted" | "error" {
  if (label === "live") return "ok";
  if (label === "mock") return "warn";
  if (label === "unavailable" || label === "blocked_by_budget") return "error";
  return "muted";
}

function displayScore(v: unknown): string {
  if (v == null || v === "") return "לא זמין";
  if (typeof v === "number") return String(v);
  return String(v);
}

function TechnicalSeoPanel({ m }: { m: ProfessionalModuleResult }) {
  const p = m.payload;
  const pages = (p.scannedPages as { url: string; label: string; status: string }[]) ?? [];
  const findings = (p.findings as { pageUrl: string; observation: string; recommendedStep: string }[]) ?? [];
  const topics = (p.topicSummaries as { topicId?: string; detail: string; tone?: string }[]) ?? [];
  return (
    <div>
      <p>
        נסרקו <strong>{displayScore(p.pagesScanned)}</strong> עמודים · סוג אתר: {displayScore(p.siteKind)}
      </p>
      {pages.length > 0 ? (
        <>
          <h3 className="admin-card-title" style={{ fontSize: "1rem", marginTop: "1rem" }}>
            עמודים
          </h3>
          <ul>
            {pages.map((pg) => (
              <li key={pg.url} dir="ltr" style={{ fontSize: "0.85rem" }}>
                {pg.url} — {pg.status}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {topics.length > 0 ? (
        <>
          <h3 className="admin-card-title" style={{ fontSize: "1rem", marginTop: "1rem" }}>
            נושאים (Meta, H1, Canonical, אינדוקס, Sitemap, Robots, Schema)
          </h3>
          <ul>
            {topics.map((t, i) => (
              <li key={`${t.detail}-${i}`}>
                {t.tone === "warn" ? "⚠ " : t.tone === "ok" ? "✓ " : ""}
                {t.detail}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="admin-muted">סיכום נושאים: לא זמין — ראה ממצאים למטה.</p>
      )}
      {findings.length > 0 ? (
        <>
          <h3 className="admin-card-title" style={{ fontSize: "1rem", marginTop: "1rem" }}>
            ממצאים
          </h3>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>עמוד</th>
                  <th>ממצא</th>
                  <th>צעד מומלץ</th>
                </tr>
              </thead>
              <tbody>
                {findings.map((f, i) => (
                  <tr key={`${f.pageUrl}-${i}`}>
                    <td dir="ltr">{f.pageUrl}</td>
                    <td>{f.observation}</td>
                    <td>{f.recommendedStep}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="admin-muted">אין ממצאי עדיפות גבוהה ברשומה שנשמרה.</p>
      )}
      {p.partialNote ? <p className="admin-muted">הערה: {String(p.partialNote)}</p> : null}
    </div>
  );
}

function PageSpeedPanel({ m }: { m: ProfessionalModuleResult }) {
  const runs = (m.payload.runs as Record<string, unknown>[]) ?? [];
  return (
    <div>
      {runs.length === 0 ? <p>לא זמין</p> : null}
      {runs.map((r) => {
        const strategy = String(r.strategy ?? "—");
        if (r.error) {
          return (
            <p key={strategy}>
              {strategy}: שגיאה — {String(r.error)}
            </p>
          );
        }
        const scores = (r.scores as Record<string, number | null>) ?? {};
        return (
          <section key={strategy} style={{ marginBottom: "1.25rem" }}>
            <h3 className="admin-card-title" style={{ fontSize: "1rem" }}>
              {strategy === "mobile" ? "Mobile" : strategy === "desktop" ? "Desktop" : strategy}
            </h3>
            <dl className="admin-detail-grid">
              <div className="admin-detail-row">
                <dt>Performance</dt>
                <dd>{displayScore(scores.performance)}</dd>
              </div>
              <div className="admin-detail-row">
                <dt>Accessibility</dt>
                <dd>{displayScore(scores.accessibility)}</dd>
              </div>
              <div className="admin-detail-row">
                <dt>Best Practices</dt>
                <dd>{displayScore(scores.bestPractices)}</dd>
              </div>
              <div className="admin-detail-row">
                <dt>SEO</dt>
                <dd>{displayScore(scores.seo)}</dd>
              </div>
              <div className="admin-detail-row">
                <dt>Lab data</dt>
                <dd>{r.labDataAvailable ? "זמין" : "לא זמין"}</dd>
              </div>
              <div className="admin-detail-row">
                <dt>Field data (CrUX)</dt>
                <dd>{r.fieldDataAvailable ? "זמין" : "לא זמין"}</dd>
              </div>
              <div className="admin-detail-row">
                <dt>תאריך בדיקה</dt>
                <dd>{r.checkedAt ? formatAdminDateTime(String(r.checkedAt)) : "לא זמין"}</dd>
              </div>
            </dl>
            <p className="admin-muted">
              המלצות מפורטות זמינות ב-PSI המלא — כאן מוצגים ציוני הקטגוריות מהספק בלבד.
            </p>
          </section>
        );
      })}
    </div>
  );
}

function TrackingPanel({ m }: { m: ProfessionalModuleResult }) {
  const systems =
    (m.payload.systems as {
      id: string;
      status: string;
      publicId: string | null;
      evidence: { kind: string; summary: string }[];
      meaningHe: string;
    }[]) ?? [];
  const statusLabel: Record<string, string> = {
    detected: "זוהה",
    partial: "זיהוי חלקי",
    not_found: "לא זוהה",
    unverified: "לא ניתן לאמת",
  };
  return (
    <div>
      {systems.length === 0 ? <p>לא זמין</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>מערכת</th>
              <th>סטטוס</th>
              <th>מזהה ציבורי</th>
              <th>מקור / ראיה</th>
            </tr>
          </thead>
          <tbody>
            {systems.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{statusLabel[s.status] ?? s.status}</td>
                <td dir="ltr">{s.publicId?.trim() || "—"}</td>
                <td>{s.evidence[0]?.summary ?? s.meaningHe}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LeadPanel({ m }: { m: ProfessionalModuleResult }) {
  const p = m.payload;
  const channels = (p.channels as string[]) ?? [];
  const issues = (p.issues as { titleHe?: string; detailHe?: string }[]) ?? [];
  const recs = (p.recommendations as { titleHe?: string; detailHe?: string }[] | string[]) ?? [];
  return (
    <div>
      <p>
        ציון הערכה: <strong>{displayScore(p.readinessScore)}</strong>
        {p.scoreConfidence ? ` · ביטחון: ${String(p.scoreConfidence)}` : null}
      </p>
      <h3 className="admin-card-title" style={{ fontSize: "1rem", marginTop: "1rem" }}>
        ערוצים שזוהו
      </h3>
      <p>{channels.length ? channels.join(", ") : "לא זמין"}</p>
      {issues.length > 0 ? (
        <>
          <h3 className="admin-card-title" style={{ fontSize: "1rem", marginTop: "1rem" }}>
            ממצאים
          </h3>
          <ul>
            {issues.map((i, idx) => (
              <li key={idx}>
                <strong>{i.titleHe ?? "ממצא"}</strong> — {i.detailHe}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {recs.length > 0 ? (
        <>
          <h3 className="admin-card-title" style={{ fontSize: "1rem", marginTop: "1rem" }}>
            המלצות
          </h3>
          <ul>
            {recs.map((r, i) => (
              <li key={i}>{typeof r === "string" ? r : `${r.titleHe ?? ""} — ${r.detailHe ?? ""}`}</li>
            ))}
          </ul>
        </>
      ) : null}
      {(p.unverifiedChecks as string[] | undefined)?.length ? (
        <p className="admin-muted">לא אומת: {(p.unverifiedChecks as string[]).join(", ")}</p>
      ) : null}
    </div>
  );
}

function ModuleBody({ m }: { m: ProfessionalModuleResult }) {
  if (m.moduleId === "technical_seo") return <TechnicalSeoPanel m={m} />;
  if (m.moduleId === "pagespeed") return <PageSpeedPanel m={m} />;
  if (m.moduleId === "tracking_tags") return <TrackingPanel m={m} />;
  if (m.moduleId === "lead_readiness") return <LeadPanel m={m} />;
  return (
    <p className="admin-muted">
      {m.summary}
      {m.dataSourceLabel === "unavailable" ? " — מודול בתשלום חסום." : ""}
    </p>
  );
}

export type ResultViewModel = {
  websiteUrl: string;
  businessName?: string;
  createdAt: string;
  finishedAt?: string;
  status: string;
  dataLane?: string;
  modules: ProfessionalModuleResult[];
  executiveSummary?: string;
  findings?: string[];
  costEstimateUsd?: number;
  costActualUsd?: number;
  isMockData?: boolean;
};

export function ProfessionalAuditResultPanels({ model }: { model: ResultViewModel }) {
  const tabs = useMemo(() => model.modules.map((m) => m.moduleId), [model.modules]);
  const [tab, setTab] = useState<string>("summary");

  const durationMin =
    model.finishedAt && model.createdAt
      ? Math.max(1, Math.round((Date.parse(model.finishedAt) - Date.parse(model.createdAt)) / 60000))
      : null;

  const active = model.modules.find((m) => m.moduleId === tab);

  return (
    <div className="admin-professional-audit-result">
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">סיכום הבדיקה</h2>
        <dl className="admin-detail-grid">
          <div className="admin-detail-row">
            <dt>אתר</dt>
            <dd dir="ltr">{model.websiteUrl}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>עסק</dt>
            <dd>{model.businessName?.trim() || "—"}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>תאריך</dt>
            <dd>{formatAdminDateTime(model.createdAt)}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>משך</dt>
            <dd>{durationMin != null ? `~${durationMin} דק׳` : model.status === "running" ? "בהרצה…" : "לא זמין"}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>סטטוס</dt>
            <dd>{model.status}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>סביבת נתונים</dt>
            <dd>{model.dataLane ?? "—"}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>עלות משוערת / בפועל</dt>
            <dd>
              ${(model.costEstimateUsd ?? 0).toFixed(2)} / $
              {model.costActualUsd != null ? model.costActualUsd.toFixed(2) : "לא זמין"}
            </dd>
          </div>
        </dl>
        <p style={{ marginTop: "0.75rem" }}>
          {model.isMockData ? badge("Mock / ללא Live", "warn") : badge("כולל נתוני Live", "ok")}
        </p>
        <p style={{ marginTop: "0.5rem" }}>{model.executiveSummary}</p>
        {model.findings && model.findings.length > 0 ? (
          <>
            <h3 style={{ fontSize: "0.95rem", marginTop: "1rem" }}>ממצאים חשובים</h3>
            <ul>
              {model.findings.slice(0, 8).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">מודולים</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1rem" }}>
          <button
            type="button"
            className={tab === "summary" ? "admin-btn admin-btn--secondary" : "admin-btn admin-btn--ghost"}
            onClick={() => setTab("summary")}
          >
            סיכום
          </button>
          {model.modules.map((m) => (
            <button
              key={m.moduleId}
              type="button"
              className={tab === m.moduleId ? "admin-btn admin-btn--secondary" : "admin-btn admin-btn--ghost"}
              onClick={() => setTab(m.moduleId)}
            >
              {MODULE_LABELS[m.moduleId] ?? m.moduleId}
              {badge(
                m.dataSourceLabel === "live" ? "Live" : m.dataSourceLabel ?? m.status,
                dataSourceTone(m.dataSourceLabel),
              )}
            </button>
          ))}
        </div>
        {tab === "summary" ? (
          <ul>
            {model.modules.map((m) => (
              <li key={m.moduleId} style={{ marginBottom: "0.5rem" }}>
                <strong>{MODULE_LABELS[m.moduleId] ?? m.moduleId}</strong> — {m.status}: {m.summary}
              </li>
            ))}
          </ul>
        ) : active ? (
          <div style={{ marginTop: "0.5rem" }}>
            <p>
              <strong>{MODULE_LABELS[active.moduleId] ?? active.moduleId}</strong>
              {badge(active.dataSourceLabel ?? "—", dataSourceTone(active.dataSourceLabel))}
            </p>
            <p className="admin-muted">{active.summary}</p>
            {active.limitations?.length ? (
              <p className="admin-muted">מגבלות: {active.limitations.join(" · ")}</p>
            ) : null}
            <ModuleBody m={active} />
          </div>
        ) : (
          <p className="admin-muted">לא זמין</p>
        )}
      </section>
    </div>
  );
}
