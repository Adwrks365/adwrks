"use client";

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
import {
  collectAllLimitations,
  keyFindingsFromModules,
  kpiForModule,
  presentationSummaryForModule,
  deriveTrackingCounts,
} from "@/lib/professional-audit/module-presenters";
import type { ProfessionalModuleResult } from "@/lib/professional-audit/types";
import { ModuleIcon } from "./ModuleIcons";
import { ProfessionalAuditReportActions } from "./ProfessionalAuditReportActions";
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
          <h3>מה דורש אימות נוסף</h3>
          <ul>
            {blocks.needsReview.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function ModuleKpiCards({
  modules,
  clientReport,
}: {
  modules: ProfessionalModuleResult[];
  clientReport?: boolean;
}) {
  return (
    <div className="admin-audit-kpi-grid">
      {modules.map((m) => {
        const kpi = kpiForModule(m);
        return (
          <article key={m.moduleId} className="admin-audit-kpi-card">
            <div className="admin-audit-kpi-card__head">
              <ModuleIcon moduleId={m.moduleId} />
              <h3>{kpi.titleHe}</h3>
            </div>
            <p className="admin-audit-kpi-card__value">{kpi.headline}</p>
            <p className="admin-muted">{kpi.sublineHe}</p>
            <p className="admin-muted">
              {kpi.statusHe}
              {!clientReport ? <> · {labelDataSource(m.dataSourceLabel)}</> : null}
            </p>
          </article>
        );
      })}
    </div>
  );
}

function ModuleAccordion({ modules }: { modules: ProfessionalModuleResult[] }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  const toggle = (id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="admin-audit-accordion">
      {modules.map((m) => {
        const expanded = open.has(m.moduleId);
        const summary = presentationSummaryForModule(m);
        const panelId = `audit-module-${m.moduleId}`;
        return (
          <article key={m.moduleId} className="admin-audit-accordion__item">
            <h3 className="admin-audit-accordion__heading">
              <button
                type="button"
                className="admin-audit-accordion__trigger"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => toggle(m.moduleId)}
              >
                <span className="admin-audit-accordion__icon">
                  <ModuleIcon moduleId={m.moduleId} />
                </span>
                <span className="admin-audit-accordion__titles">
                  <span className="admin-audit-accordion__title">{labelProfessionalModule(m.moduleId)}</span>
                  <span className="admin-muted admin-audit-accordion__subtitle">{summary}</span>
                </span>
                <span className="admin-audit-accordion__meta">
                  {badge(labelModuleRunStatus(m.status), m.status === "completed" ? "ok" : m.status === "failed" ? "error" : "warn")}
                </span>
                <span className="admin-audit-accordion__chevron" aria-hidden>
                  {expanded ? "▴" : "▾"}
                </span>
              </button>
            </h3>
            <div id={panelId} className="admin-audit-accordion__panel" hidden={!expanded}>
              <p className="admin-muted">
                {badge(labelDataSource(m.dataSourceLabel), dataSourceTone(m.dataSourceLabel))}
              </p>
              <ModuleBody m={m} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

function LimitationsAccordion({ lines }: { lines: string[] }) {
  const [open, setOpen] = useState(false);
  if (!lines.length) return null;
  return (
    <section className="admin-card admin-card--padded">
      <h2 className="admin-card-title">
        <button
          type="button"
          className="admin-audit-accordion__trigger admin-audit-accordion__trigger--section"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          מגבלות ושיטת הבדיקה
          <span className="admin-audit-accordion__chevron" aria-hidden>
            {open ? "▴" : "▾"}
          </span>
        </button>
      </h2>
      <div className="admin-audit-accordion__panel" hidden={!open}>
        <ul>
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    </section>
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
  const counts = deriveTrackingCounts(p);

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
  return <p className="admin-muted">{presentationSummaryForModule(m)}</p>;
}

export type ResultViewModel = {
  checkId?: string;
  websiteUrl: string;
  businessName?: string;
  createdAt: string;
  finishedAt?: string;
  presentedAt?: string;
  status: string;
  dataLane?: string;
  modules: ProfessionalModuleResult[];
  executiveSummary?: string;
  findings?: string[];
  costEstimateUsd?: number;
  costActualUsd?: number;
  isMockData?: boolean;
  clientReport?: boolean;
  leadEmail?: string;
  leadPhone?: string;
};

export function ProfessionalAuditResultPanels({ model }: { model: ResultViewModel }) {
  const execBlocks = useMemo(() => buildExecutiveSummaryBlocks(model.modules), [model.modules]);
  const limitationLines = useMemo(() => collectAllLimitations(model.modules), [model.modules]);
  const keyFindings = useMemo(() => keyFindingsFromModules(model.modules), [model.modules]);

  const durationMin =
    model.finishedAt && model.createdAt
      ? Math.max(1, Math.round((Date.parse(model.finishedAt) - Date.parse(model.createdAt)) / 60000))
      : null;

  const completedModules = model.modules.filter((m) => m.status === "completed" || m.status === "partial").length;
  const hideInternalCost = model.clientReport === true;
  const rootId = "admin-audit-report-root";

  return (
    <div id={rootId} className="admin-professional-audit-result" dir="rtl">
      <header className="admin-audit-report-header">
        <h1 className="admin-audit-report-header__title">{model.businessName?.trim() || "דוח בדיקה מקצועית"}</h1>
        <p className="admin-muted">
          <BdiLtr>{model.websiteUrl}</BdiLtr>
        </p>
        <p className="admin-muted">
          תאריך בדיקה: {formatAdminDateTime(model.createdAt)}
          {model.presentedAt ? (
            <> · תצוגת דוח: {formatAdminDateTime(model.presentedAt)}</>
          ) : null}
        </p>
        <div className="admin-audit-report-header__status">
          {badge(labelRunStatus(model.status), model.status === "completed" ? "ok" : "warn")}
          <span className="admin-muted">
            משך: {durationMin != null ? `כ-${durationMin} דקות` : model.status === "running" ? "בהרצה…" : "—"} · מודולים{" "}
            {completedModules}/{model.modules.length}
          </span>
          {!hideInternalCost ? (
            <>
              {model.isMockData ? badge("נתוני הדגמה", "warn") : badge("נתונים אמיתיים", "ok")}
              <span className="admin-muted"> · {labelDataLane(model.dataLane)}</span>
            </>
          ) : null}
        </div>
        {!hideInternalCost && (model.costActualUsd != null || model.costEstimateUsd != null) ? (
          <p className="admin-muted admin-audit-internal-only">
            עלות API (פנימי): <MoneyUsd amount={model.costEstimateUsd ?? 0} /> משוער ·{" "}
            {model.costActualUsd != null ? <MoneyUsd amount={model.costActualUsd} /> : "לא זמין"} בפועל
          </p>
        ) : null}
      </header>

      {!model.clientReport && model.checkId ? (
        <ProfessionalAuditReportActions
          checkId={model.checkId}
          websiteUrl={model.websiteUrl}
          businessName={model.businessName}
          status={model.status}
          leadEmail={model.leadEmail}
          leadPhone={model.leadPhone}
          pdfTargetId={rootId}
          compact
        />
      ) : null}

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">מדדים מרכזיים</h2>
        <ModuleKpiCards modules={model.modules} clientReport={model.clientReport} />
      </section>

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">סיכום מנהלים</h2>
        <ExecutiveSummarySection blocks={execBlocks} />
      </section>

      {keyFindings.length > 0 ? (
        <section className="admin-card admin-card--padded">
          <h2 className="admin-card-title">ממצאים והמלצות מרכזיות</h2>
          <ul>
            {keyFindings.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="admin-card admin-card--padded">
        <h2 className="admin-card-title">פירוט מודולים</h2>
        <ModuleAccordion modules={model.modules} />
      </section>

      <LimitationsAccordion lines={limitationLines} />
    </div>
  );
}