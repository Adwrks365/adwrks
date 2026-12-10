"use client";

import { useState } from "react";

type LeadRow = {
  lead_id: string;
  full_name: string;
  business_name: string | null;
  phone: string;
  email: string | null;
  website_url: string | null;
  source_label: string;
  tool_id: string | null;
  page_path: string | null;
  locale: string;
  status: string;
  notes: string | null;
  created_at: string;
};

const STATUSES = [
  "new",
  "in_progress",
  "contacted",
  "proposal_sent",
  "won",
  "not_relevant",
] as const;

export function AdminLeadsTable({ leads, canEdit }: { leads: LeadRow[]; canEdit: boolean }) {
  const [rows, setRows] = useState(leads);

  async function updateStatus(leadId: string, status: string) {
    const res = await fetch("/api/admin/leads/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId, status }),
    });
    if (!res.ok) return;
    setRows((prev) => prev.map((r) => (r.lead_id === leadId ? { ...r, status } : r)));
  }

  if (rows.length === 0) {
    return <p className="mt-3 text-sm text-slate-600">אין לידים שמורים עדיין.</p>;
  }

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-start text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="py-2 pe-2">שם</th>
            <th className="py-2 pe-2">טלפון</th>
            <th className="py-2 pe-2">מקור</th>
            <th className="py-2 pe-2">סטטוס</th>
            <th className="py-2">נוצר</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((lead) => (
            <tr key={lead.lead_id} className="border-b border-slate-100">
              <td className="py-2 pe-2 font-medium">{lead.full_name}</td>
              <td className="py-2 pe-2">{lead.phone}</td>
              <td className="py-2 pe-2">
                {lead.tool_id ?? lead.source_label}
                {lead.page_path ? (
                  <span className="block text-xs text-slate-500">{lead.page_path}</span>
                ) : null}
              </td>
              <td className="py-2 pe-2">
                {canEdit ? (
                  <select
                    className="rounded border border-slate-300 px-2 py-1"
                    value={lead.status}
                    onChange={(e) => updateStatus(lead.lead_id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                ) : (
                  lead.status
                )}
              </td>
              <td className="py-2 text-xs text-slate-500">{lead.created_at.slice(0, 10)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}