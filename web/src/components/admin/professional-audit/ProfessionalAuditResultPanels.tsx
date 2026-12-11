"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatAdminDateTime } from "@/lib/admin/format-admin-datetime";
import {
  labelDataLane,
  labelDataSource,
  labelLeadChannel,
  labelModuleRunStatus,
  labelPageScanStatus,
  labelProfessionalModule,
  labelRunStatus,
  labelScoreConfidence,
  labelSiteKind,
  labelTrackingStatus,
  labelTrackingSystem,
} from "@/lib/professional-audit/display-labels";
import {
  buildExecutiveSummaryBlocks,
  type ExecutiveSummaryBlocks,
} from "@/lib/professional-audit/executive-summary";
import { formatLeadFindingRow, leadFindingsFromPayload } from "@/lib/professional-audit/format-display";
import type { ProfessionalModuleResult } from "@/lib/professional-audit/types";
import type { SiteCheckSeoPageRow } from "@/lib/site-check/types";
import { BdiLtr, MoneyUsd } from "./RtlText";

function badge(label: string, tone: "ok" | "warn" | "muted" | "error") {
  const colors = {
    ok: { bg: "#e8f5e9", color: "#2e7d32" },
    warn: { bg: "#fff8e1", color: "#f57f17" },
    muted: { bg: "#f5f5f5", color: "#616161" },
    error: { bg: "#ffebee", color: "#c62828" },
  };
  const c = colors[tone];
  return (
    <span className={`admin-audit-badge admin-audit-badge--${tone}`} style={{ background: c.bg, color: c.color }}>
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

function cellOrDash(v: string | undefined): string {
  const t = v?.trim();
  return t ? t : "לא זמין";
}

function ExecutiveSummarySection({ blocks }: { blocks: ExecutiveSummaryBlocks }) {
  return (
    <section className="admin-audit-exec">
      {blocks.ok.length > 0 ? (
        <div>
          <h3>מה נמצא תקין</h3>
          <ul>
            {blocks.ok.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {blocks.needsAction.length > 0 ? (
        <div>
          <h3>מה דורש טיפול</h3>
          <ul>
            {blocks.needsAction.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {blocks.needsReview.length > 0 ? (
        <div>
          <h3>מה דורש בדיקה נוספת</h3>
          <ul>
            {blocks.needsReview.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {blocks.limitations.length > 0 ? (
        <div>
          <h3>מגבלות הבדיקה</h3>
          <ul>
            {blocks.limitations.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {blocks.recommendations.length > 0 ? (
        <div>
          <h3>המלצות לפעולה</h3>
          <ul>
            {blocks.recommendations.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function ModuleSummaryCards({ modules }: { modules: ProfessionalModuleResult[] }) {
  return (
    <div className="admin-audit-kpi-grid">
      {modules.map((m) => (
        <article key={m.moduleId} className="admin-audit-kpi-card">
          <h3>{labelProfessionalModule(m.moduleId)}</h3>
          <p className="admin-audit-kpi-card__value">{m.summary}</p>
          <p className="admin-muted">
            {labelModuleRunStatus(m.status)} · {labelDataSource(m.dataSourceLabel)}
          </p>
        </article>
      ))}
    </div>
  );
}

function TechnicalSeoPanel({ m }: { m: ProfessionalModuleResult }) {
  const p = m.payload;
  const rows = (p.seoPageRows as SiteCheckSeoPageRow[] | undefined) ?? [];
  const findings = (p.findings as { pageUrl: string; observation: string; recommendedStep: string }[]) ?? [];
  const topics = (p.topicSummaries as { detail: string; tone?: string }[]) ?? [];
  const auditScore = p.auditScore as { score?: number } | undefined;
  const metrics = p.metrics as { brokenLinksVerified?: number; contentScanned?: number } | undefined;

  return (
    <div>
      <p className="admin-muted">
        הציון ({displayScore(auditScore?.score)}) מבוסס על המדגם שנסרק ויכולות מנוע Site Check — ציון גבוה אינו מבטיח
        שכל האתר תקין.
      </p>
      <ul className="admin-kpi-row">
        <li>
          עמודים שנסרקו: <strong>{displayScore(p.pagesScanned)}</strong>
        </li>
        <li>סוג אתר: {labelSiteKind(String(p.siteKind ?? ""))}</li>
        <li>ממצאים בעדיפות: {findings.length}</li>
        {metrics?.brokenLinksVerified != null ? <li>קישורים שבורים שאומתו: {metrics.brokenLinksVerified}</li> : null}
      </ul>
      {rows.length > 0 ? (
        <div className="admin-table-wrap">
          <table className="admin-table admin-audit-seo-table">
            <thead>
              <tr>
                <th>עמוד</th>
                <th>סטטוס</th>
                <th>כותרת</th>
                <th>תיאור מטא</th>
                <th>H1</th>
                <th>אינדוקס (robots)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((pg) => (
                <tr key={pg.url}>
                  <td>
                    <BdiLtr>{pg.url}</BdiLtr>
                  </td>
                  <td>{labelPageScanStatus(pg.scanStatus)}</td>
                  <td>{cellOrDash(pg.title)}</td>
                  <td>{cellOrDash(pg.metaDescription)}</td>
                  <td>{cellOrDash(pg.h1)}</td>
                  <td>{cellOrDash(pg.robots) || "לא נבדק"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {topics.length > 0 ? (
        <>
          <h3 className="admin-card-title admin-subtitle">סיכום נושאים</h3>
          <ul>
            {topics.map((t, i) => (
              <li key={`${t.detail}-${i}`}>{t.detail}</li>
            ))}
          </ul>
        </>
      ) : null}
      {findings.length > 0 ? (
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
                  <td>
                    <BdiLtr>{f.pageUrl}</BdiLtr>
                  </td>
                  <td>{f.observation}</td>
                  <td>{f.recommendedStep}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="admin-muted">לא אותרו ממצאי עדיפות גבוהה במדגם שנשמר.</p>
      )}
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
              <BdiLtr>{strategy}</BdiLtr>: שגיאה — {String(r.error)}
            </p>
          );
        }
        const scores = (r.scores as Record<string, number | null>) ?? {};
        const stratHe = strategy === "mobile" ? "מובייל" : strategy === "desktop" ? "שולחן עבודה" : strategy;
        return (
          <section key={strategy} className="admin-audit-psi-block">
            <h3 className="admin-card-title admin-subtitle">{stratHe}</h3>
            <dl className="admin-detail-grid">
              <div className="admin-detail-row">
                <dt>ביצועים</dt>
                <dd>
                  <BdiLtr>{displayScore(scores.performance)}</BdiLtr>
                </dd>
              </div>
              <div className="admin-detail-row">
                <dt>נגישות</dt>
                <dd>
                  <BdiLtr>{displayScore(scores.accessibility)}</BdiLtr>
                </dd>
              </div>
              <div className="admin-detail-row">
                <dt>מומלצות</dt>
                <dd>
                  <BdiLtr>{displayScore(scores.bestPractices)}</BdiLtr>
                </dd>
              </div>
              <div className="admin-detail-row">
                <dt>SEO</dt>
                <dd>
                  <BdiLtr>{displayScore(scores.seo)}</BdiLtr>
                </dd>
              </div>
            </dl>
          </section>
        );
      })}
    </div>
  );
}

function TrackingPanel({ m }: { m: ProfessionalModuleResult }) {
  const p = m.payload;
  const systems =
    (p.systems as {
      id: string;
      status: string;
      publicId: string | null;
      evidence: { kind: string; summary: string }[];
      meaningHe: string;
      tipHe?: string;
    }[]) ?? [];
  const counts = {
    checked: Number(p.summaryChecked ?? systems.length),
    detected: Number(p.summaryDetected ?? systems.filter((s) => s.status === "detected").length),
    partial: Number(p.summaryPartial ?? systems.filter((s) => s.status === "partial").length),
    notInScan: Number(p.summaryNotInScan ?? systems.filter((s) => s.status === "not_found").length),
    unverified: Number(p.summaryUnverified ?? systems.filter((s) => s.status === "unverified").length),
  };

  return (
    <div>
      <p>
        נבדקו <strong>{counts.checked}</strong> מערכות · זוהו במלואן <strong>{counts.detected}</strong> · חלקית{" "}
        <strong>{counts.partial}</strong> · לא בסריקה <strong>{counts.notInScan}</strong> · לא ניתן לאמת{" "}
        <strong>{counts.unverified}</strong>
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>מערכת</th>
              <th>סטטוס</th>
              <th>מזהה ציבורי</th>
              <th>ראיה / הסבר</th>
            </tr>
          </thead>
          <tbody>
            {systems.map((s) => (
              <tr key={s.id}>
                <td>{labelTrackingSystem(s.id)}</td>
                <td>{labelTrackingStatus(s.status)}</td>
                <td>{s.publicId?.trim() ? <BdiLtr>{s.publicId}</BdiLtr> : "—"}</td>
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
  const issues = leadFindingsFromPayload(p.issues);
  const positives = leadFindingsFromPayload(p.positives);
  const recs = leadFindingsFromPayload(p.recommendations);
  const unverified = leadFindingsFromPayload(p.unverifiedChecks);

  const channelCards = [
    "tel",
    "whatsapp",
    "email",
    "form",
    "contact_page",
    "cta",
  ] as const;

  return (
    <div>
      <p>
        ציון מוכנות: <strong>{displayScore(p.readinessScore)}</strong>
        {p.scoreConfidence ? <> · {labelScoreConfidence(String(p.scoreConfidence))}</> : null}
      </p>
      <p className="admin-muted">
        הציון משקף זיהוי ערוצי קשר במדגם — אינו מבטיח שליחת טופס מוצלחת או שיעור המרה.
      </p>
      <h3 className="admin-card-title admin-subtitle">ערוצי קשר</h3>
      <div className="admin-audit-channel-grid">
        {channelCards.map((ch) => {
          const found = channels.includes(ch);
          return (
            <div key={ch} className={`admin-audit-channel-card${found ? " is-found" : ""}`}>
              <strong>{labelLeadChannel(ch)}</strong>
              <span>{found ? "זוהה במדגם" : "לא זוהה / לא נבדק"}</span>
            </div>
          );
        })}
      </div>
      {positives.length > 0 ? (
        <>
          <h3 className="admin-card-title admin-subtitle">חיובי</h3>
          <ul>
            {positives.map((f) => {
              const row = formatLeadFindingRow(f);
              return (
                <li key={f.id}>
                  <strong>{row.title}</strong>
                  {row.detail ? ` — ${row.detail}` : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      {issues.length > 0 ? (
        <>
          <h3 className="admin-card-title admin-subtitle">ממצאים</h3>
          <ul>
            {issues.map((f) => {
              const row = formatLeadFindingRow(f);
              return (
                <li key={f.id}>
                  <strong>{row.title}</strong>
                  {row.detail ? ` — ${row.detail}` : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      {unverified.length > 0 ? (
        <>
          <h3 className="admin-card-title admin-subtitle">לא ניתן לאמת</h3>
          <ul className="admin-audit-unverified-list">
            {unverified.map((f) => {
              const row = formatLeadFindingRow(f);
              return (
                <li key={f.id}>
                  <strong>{row.title}</strong>
                  <p>{row.detail}</p>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
      {recs.length > 0 ? (
        <>
          <h3 className="admin-card-title admin-subtitle">המלצות</h3>
          <ul>
            {recs.map((f) => {
              const row = formatLeadFindingRow(f);
              return (
                <li key={f.id}>
                  <strong>{row.title}</strong>
                  {row.detail ? ` — ${row.detail}` : null}
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </div>
  );
}

function ModuleBody({ m }: { m: ProfessionalModuleResult }) {
  if (m.moduleId === "technical_seo") return <TechnicalSeoPanel m={m} />;
  if (m.moduleId === "pagespeed") return <PageSpeedPanel m={m} />;
  if (m.moduleId === "tracking_tags") return <TrackingPanel m={m} />;
  if (m.moduleId === "lead_readiness") return <LeadPanel m={m} />;
  return <p className="admin-muted">{m.summary}</p>;
}

export type ResultViewModel = {
  checkId?: string;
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
  clientReport?: boolean;
};

export function ProfessionalAuditResultPanels({ model }: { model: ResultViewModel }) {
  const tabs = useMemo(() => model.modules.map((m) => m.moduleId), [model.modules]);
  const [tab, setTab] = useState<string>("summary");
  const execBlocks = useMemo(() => buildExecutiveSummaryBlocks(model.modules), [model.modules]);

  const durationMin =
    model.finishedAt && model.createdAt
      ? Math.max(1, Math.round((Date.parse(model.finishedAt) - Date.parse(model.createdAt)) / 60000))
      : null;

  const completedModules = model.modules.filter((m) => m.status === "completed" || m.status === "partial").length;
  const active = model.modules.find((m) => m.moduleId === tab);
  const hideInternalCost = model.clientReport === true;

  return (
    <div className="admin-professional-audit-result" dir="rtl">
      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">כותרת הדוח</h2>
        <dl className="admin-detail-grid">
          <div className="admin-detail-row">
            <dt>עסק</dt>
            <dd>{model.businessName?.trim() || "—"}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>אתר</dt>
            <dd>
              <BdiLtr>{model.websiteUrl}</BdiLtr>
            </dd>
          </div>
          <div className="admin-detail-row">
            <dt>תאריך ושעה</dt>
            <dd>{formatAdminDateTime(model.createdAt)}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>משך</dt>
            <dd>{durationMin != null ? `כ-${durationMin} דקות` : model.status === "running" ? "בהרצה…" : "לא זמין"}</dd>
          </div>
          <div className="admin-detail-row">
            <dt>מודולים שהושלמו</dt>
            <dd>
              {completedModules} / {model.modules.length}
            </dd>
          </div>
          <div className="admin-detail-row">
            <dt>סטטוס</dt>
            <dd>{labelRunStatus(model.status)}</dd>
          </div>
          {!hideInternalCost ? (
            <div className="admin-detail-row">
              <dt>סביבת נתונים</dt>
              <dd>{labelDataLane(model.dataLane)}</dd>
            </div>
          ) : null}
          {!hideInternalCost && (model.costActualUsd != null || model.costEstimateUsd != null) ? (
            <div className="admin-detail-row">
              <dt>עלות API (פנימי)</dt>
              <dd>
                <MoneyUsd amount={model.costEstimateUsd ?? 0} /> משוער ·{" "}
                {model.costActualUsd != null ? <MoneyUsd amount={model.costActualUsd} /> : "לא זמין"} בפועל
              </dd>
            </div>
          ) : null}
        </dl>
        {!model.clientReport ? (
          <p style={{ marginTop: "0.75rem" }}>
            {model.isMockData ? badge("נתוני הדגמה", "warn") : badge("נתונים אמיתיים", "ok")}
          </p>
        ) : null}
      </section>

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">סיכום מנהלים</h2>
        <ExecutiveSummarySection blocks={execBlocks} />
      </section>

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">כרטיסי מודולים</h2>
        <ModuleSummaryCards modules={model.modules} />
      </section>

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">פירוט לפי מודול</h2>
        <div className="admin-audit-tabs">
          <button
            type="button"
            className={tab === "summary" ? "admin-btn admin-btn--secondary" : "admin-btn admin-btn--ghost"}
            onClick={() => setTab("summary")}
          >
            תמצית
          </button>
          {tabs.map((id) => (
            <button
              key={id}
              type="button"
              className={tab === id ? "admin-btn admin-btn--secondary" : "admin-btn admin-btn--ghost"}
              onClick={() => setTab(id)}
            >
              {labelProfessionalModule(id)}
            </button>
          ))}
        </div>
        {tab === "summary" ? (
          <ul>
            {model.modules.map((m) => (
              <li key={m.moduleId} style={{ marginBottom: "0.5rem" }}>
                <strong>{labelProfessionalModule(m.moduleId)}</strong> — {labelModuleRunStatus(m.status)}: {m.summary}
              </li>
            ))}
          </ul>
        ) : active ? (
          <div style={{ marginTop: "0.75rem" }}>
            <p>
              <strong>{labelProfessionalModule(active.moduleId)}</strong>{" "}
              {badge(labelDataSource(active.dataSourceLabel), dataSourceTone(active.dataSourceLabel))}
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

      {!model.clientReport && model.checkId ? (
        <p className="admin-actions-row">
          <Link className="admin-btn admin-btn--secondary" href={`/admin/professional-audit/${model.checkId}/report/`}>
            דוח ללקוח / הדפסה
          </Link>
        </p>
      ) : null}
    </div>
  );
}