"use client";

import { useEffect, useState } from "react";
import { adminGet } from "./admin-fetch";
import {
  ProfessionalAuditClientReport,
} from "./professional-audit/ProfessionalAuditClientReport";
import type { ResultViewModel } from "./professional-audit/ProfessionalAuditResultPanels";
import type { ProfessionalModuleResult } from "@/lib/professional-audit/types";

type RunRow = {
  check_id: string;
  website_url: string;
  status: string;
  created_at: string;
  completed_at: string | null;
  result_json: {
    input?: { businessName?: string; websiteUrl?: string };
    startedAt?: string;
    finishedAt?: string;
    report?: {
      modules?: ProfessionalModuleResult[];
    };
    modules?: ProfessionalModuleResult[];
  } | null;
};

function toViewModel(run: RunRow): ResultViewModel {
  const raw = run.result_json;
  const report = raw?.report;
  const modules = report?.modules ?? raw?.modules ?? [];
  return {
    checkId: run.check_id,
    websiteUrl: run.website_url,
    businessName: raw?.input?.businessName,
    createdAt: raw?.startedAt ?? run.created_at,
    finishedAt: raw?.finishedAt ?? run.completed_at ?? undefined,
    status: run.status,
    modules,
  };
}

export function AdminProfessionalAuditClientReport({ checkId }: { checkId: string }) {
  const [model, setModel] = useState<ResultViewModel | null>(null);

  useEffect(() => {
    (async () => {
      const res = await adminGet<{ run: RunRow }>(
        `/api/admin/professional-audit/runs/${encodeURIComponent(checkId)}/`,
      );
      if (res.ok) setModel(toViewModel(res.data.run));
    })();
  }, [checkId]);

  if (!model) return <p className="admin-muted">טוען דוח…</p>;
  return <ProfessionalAuditClientReport model={model} />;
}