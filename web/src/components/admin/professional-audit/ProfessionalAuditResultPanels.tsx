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
  type ModuleKpi,
} from "@/lib/professional-audit/module-presenters";
import { clientFacingLine } from "@/lib/professional-audit/client-report-copy";
import { pageSpeedKpiForClient, pageSpeedRunsFromPayload } from "@/lib/professional-audit/pagespeed-presenter";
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
  if (label === "cached" || label === "mixed") return "warn";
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
          <ul className="admin-audit-rtl-list">
            {blocks.ok.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {blocks.needsAction.length > 0 ? (
        <div>
          <h3>מה דורש טיפול</h3>
          <ul className="admin-audit-rtl-list">
            {blocks.needsAction.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {blocks.needsReview.length > 0 ? (
        <div>
          <h3>מה דורש אימות נוסף</h3>
          <ul className="admin-audit-rtl-list">
            {blocks.needsReview.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function expandModuleKpis(modules: ProfessionalModuleResult[]): { key: string; kpi: ModuleKpi; m: ProfessionalModuleResult }[] {
  const out: { key: string; kpi: ModuleKpi; m: ProfessionalModuleResult }[] = [];
  for (const m of modules) {
    if (m.moduleId === "pagespeed") {
      const runs = pageSpeedRunsFromPayload(m.payload);
      const statusHe = labelModuleRunStatus(m.status);
      const { partial } = pageSpeedKpiForClient(runs);
      for (const strategy of ["desktop", "mobile"] as const) {
        const run = runs.find((r) => r.strategy === strategy);
        const stratHe = strategy === "mobile" ? "נייד" : "מחשב";
        const perf = run?.scores?.performance;
        const headline = perf != null ? String(perf) : "לא זמין";
        let sublineHe = perf != null ? "ביצועים (מעבדה)" : run?.error ? `לא זמין — ${String(run.error)}` : "לא זמין";
        if (partial && strategy === "mobile") sublineHe += " · התקבלו נתוני ביצועים חלקיים";
        out.push({
          key: `pagespeed-${strategy}`,
          m,
          kpi: {
            moduleId: m.moduleId,
            titleHe: `PageSpeed · ${stratHe}`,
            headline,
            sublineHe,
            statusHe,
          },
        });
      }
      if (runs.length === 0) out.push({ key: m.moduleId, m, kpi: kpiForModule(m) });
      continue;
    }
    out.push({ key: m.moduleId, m, kpi: kpiForModule(m) });
  }
  return out;
}

function ModuleKpiCards({
  modules,
  clientReport,
}: {
  modules: ProfessionalModuleResult[];
  clientReport?: boolean;
}) {
  const entries = expandModuleKpis(modules);
  return (
    <div className="admin-audit-kpi-grid">
      {entries.map(({ key, kpi, m }) => {
        return (
          <article key={key} className="admin-audit-kpi-card">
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

function ModuleAccordion({
  modules,
  clientReport,
  pdfMode,
}: {
  modules: ProfessionalModuleResult[];
  clientReport?: boolean;
  pdfMode?: boolean;
}) {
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
        const expanded = pdfMode ? true : open.has(m.moduleId);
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
              {!clientReport ? (
                <p className="admin-muted">
                  {badge(labelDataSource(m.dataSourceLabel), dataSourceTone(m.dataSourceLabel))}
                </p>
              ) : null}
              <ModuleBody m={m} clientReport={clientReport} pdfMode={pdfMode} />
            </div>
          </article>
        );
      })}
    </div>
  );
}

function LimitationsAccordion({ lines, pdfMode }: { lines: string[]; pdfMode?: boolean }) {
  const [open, setOpen] = useState(false);
  const expanded = pdfMode ? true : open;
  if (!lines.length) return null;
  return (
    <section className="admin-card admin-card--padded">
      <h2 className="admin-card-title">
        <button
          type="button"
          className="admin-audit-accordion__trigger admin-audit-accordion__trigger--section"
          aria-expanded={expanded}
          onClick={() => !pdfMode && setOpen((v) => !v)}
        >
          מגבלות ושיטת הבדיקה
          <span className="admin-audit-accordion__chevron" aria-hidden>
            {expanded ? "▴" : "▾"}
          </span>
        </button>
      </h2>
      <div className="admin-audit-accordion__panel" hidden={!expanded}>
        <ul className="admin-audit-rtl-list">
          {lines.map((line) => (
            <li key={line}>{clientFacingLine(line)}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function SeoPageTable({ rows }: { rows: SiteCheckSeoPageRow[] }) {
  return (
    <div className="admin-table-wrap admin-audit-pdf-avoid-break">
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
  );
}

function TechnicalSeoPanel({ m, clientReport }: { m: ProfessionalModuleResult; clientReport?: boolean }) {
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
        clientReport ? (
          <section className="admin-audit-appendix admin-audit-pdf-avoid-break">
            <h3 className="admin-card-title admin-subtitle">נספח — פירוט עמודים שנסרקו ({rows.length})</h3>
            <SeoPageTable rows={rows} />
          </section>
        ) : (
          <SeoPageTable rows={rows} />
        )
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
  const runs = pageSpeedRunsFromPayload(m.payload);
  const { partial } = pageSpeedKpiForClient(runs);
  return (
    <div>
      {partial ? (
        <p className="admin-callout admin-callout--warn admin-audit-pdf-avoid-break">התקבלו נתוני ביצועים חלקיים.</p>
      ) : null}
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

function trackingEvidenceCell(s: {
  id: string;
  status: string;
  publicId: string | null;
  evidence: { kind: string; summary: string }[];
  meaningHe: string;
  tipHe?: string;
}): string {
  const raw = s.evidence[0]?.summary ?? s.meaningHe;
  let text = clientFacingLine(raw);
  if (s.id === "gtm" && s.status === "partial" && !s.publicId?.trim()) {
    text =
      "זיהוי חלקי — לא אומת מזהה GTM במקור. ייתכן שמדובר ב-gtag/Google Analytics ולא ב-Google Tag Manager; מומלץ לבדוק במקור.";
  }
  return text;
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
                <td>{trackingEvidenceCell(s)}</td>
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

function GoogleVisibilityPanel({
  m,
  clientReport,
}: {
  m: ProfessionalModuleResult;
  clientReport?: boolean;
}) {
  const rows = (m.payload.rows as {
    query: string;
    device: string;
    organicPosition: number | null;
    organicUrl: string | null;
    notFoundInRange?: boolean;
    aiStatus?: string;
    dataCollectedAt?: string;
    fromCache?: boolean;
  }[]) ?? [];
  const locationLabel = String(m.payload.locationReportLabel ?? "");
  if (!rows.length) return <p className="admin-muted">{presentationSummaryForModule(m)}</p>;
  return (
    <div className="admin-audit-table-wrap">
      <p className="admin-muted">
        מיקום: {locationLabel || "—"} · שפה {String(m.payload.searchLanguageCode ?? "")} · עומק{" "}
        {String((m.payload.settings as { depth?: number } | undefined)?.depth ?? "")}
        {!clientReport && m.costUsdActual != null ? ` · עלות API בפועל: $${m.costUsdActual.toFixed(4)}` : ""}
        {!clientReport ? ` · מקור: ${labelDataSource(m.dataSourceLabel)}` : ""}
      </p>
      <table className="admin-audit-table">
        <thead>
          <tr>
            <th>ביטוי</th>
            <th>מכשיר</th>
            <th>מיקום אורגני</th>
            <th>עמוד מדורג</th>
            <th>AI Overview</th>
            {!clientReport ? <th>איסוף</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.query}-${r.device}`}>
              <td>{r.query}</td>
              <td><BdiLtr>{r.device}</BdiLtr></td>
              <td>
                {r.organicPosition != null
                  ? r.organicPosition
                  : r.notFoundInRange
                    ? "לא נמצא בטווח שנבדק"
                    : "—"}
              </td>
              <td><BdiLtr>{r.organicUrl ?? "—"}</BdiLtr></td>
              <td>{r.aiStatus ?? "—"}</td>
              {!clientReport ? (
                <td className="admin-muted">
                  {r.dataCollectedAt ? new Date(r.dataCollectedAt).toLocaleString("he-IL") : "—"}
                  {r.fromCache ? " (מטמון)" : ""}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ModuleBody({
  m,
  clientReport,
  pdfMode: _pdfMode,
}: {
  m: ProfessionalModuleResult;
  clientReport?: boolean;
  pdfMode?: boolean;
}) {
  if (m.moduleId === "technical_seo") return <TechnicalSeoPanel m={m} clientReport={clientReport} />;
  if (m.moduleId === "pagespeed") return <PageSpeedPanel m={m} />;
  if (m.moduleId === "tracking_tags") return <TrackingPanel m={m} />;
  if (m.moduleId === "lead_readiness") return <LeadPanel m={m} />;
  if (m.moduleId === "google_visibility") return <GoogleVisibilityPanel m={m} clientReport={clientReport} />;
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
  pdfMode?: boolean;
  reportLanguage?: "he" | "en";
  leadEmail?: string;
  leadPhone?: string;
};

export function ProfessionalAuditResultPanels({ model }: { model: ResultViewModel }) {
  const execBlocks = useMemo(
    () => buildExecutiveSummaryBlocks(model.modules, { clientFacing: model.clientReport }),
    [model.modules, model.clientReport],
  );
  const limitationLines = useMemo(() => collectAllLimitations(model.modules), [model.modules]);
  const keyFindings = useMemo(() => keyFindingsFromModules(model.modules), [model.modules]);

  const durationMin =
    model.finishedAt && model.createdAt
      ? Math.max(1, Math.round((Date.parse(model.finishedAt) - Date.parse(model.createdAt)) / 60000))
      : null;

  const completedModules = model.modules.filter((m) => m.status === "completed" || m.status === "partial").length;
  const hideInternalCost = model.clientReport === true;
  const rootId = model.clientReport ? "client-audit-report-body" : "admin-audit-report-root";
  const pdfMode = model.pdfMode === true;

  return (
    <div
      id={rootId}
      className={`admin-professional-audit-result${pdfMode ? " admin-professional-audit-result--pdf" : ""}`}
      dir="rtl"
    >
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
          reportLanguage={model.reportLanguage}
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
        <ModuleAccordion modules={model.modules} clientReport={model.clientReport} pdfMode={pdfMode} />
      </section>

      <LimitationsAccordion lines={limitationLines} pdfMode={pdfMode} />
    </div>
  );
}