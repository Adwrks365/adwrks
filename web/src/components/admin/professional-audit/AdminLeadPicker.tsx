"use client";

import { useCallback, useEffect, useState } from "react";
import { adminGet } from "../admin-fetch";

type LeadRow = {
  lead_id: string;
  full_name: string | null;
  business_name: string | null;
  phone: string | null;
  email: string | null;
  website_url: string | null;
};

type Props = {
  value: string;
  onChange: (leadId: string) => void;
  disabled?: boolean;
};

function leadLabel(lead: LeadRow): string {
  const name = lead.business_name?.trim() || lead.full_name?.trim() || "ליד ללא שם";
  const bits = [name];
  if (lead.phone?.trim()) bits.push(lead.phone.trim());
  if (lead.email?.trim()) bits.push(lead.email.trim());
  return bits.join(" · ");
}

export function AdminLeadPicker({ value, onChange, disabled }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LeadRow[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const search = useCallback(async (q: string) => {
    const params = new URLSearchParams({ pageSize: "8", page: "1" });
    if (q.trim()) params.set("q", q.trim());
    const res = await adminGet<{ leads: LeadRow[] }>(`/api/admin/leads/?${params.toString()}`);
    if (res.ok) setResults(res.data.leads ?? []);
  }, []);

  useEffect(() => {
    if (!value) {
      setSelectedLabel(null);
      return;
    }
    void search("").then(() => {
      setSelectedLabel((prev) => prev ?? "ליד מקושר");
    });
  }, [value, search]);

  return (
    <label className="admin-field admin-lead-picker">
      <span>שיוך לליד (אופציונלי)</span>
      {value && selectedLabel ? (
        <div className="admin-lead-picker__selected">
          <span>{selectedLabel}</span>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            disabled={disabled}
            onClick={() => {
              onChange("");
              setSelectedLabel(null);
              setQuery("");
            }}
          >
            הסר שיוך
          </button>
        </div>
      ) : (
        <>
          <input
            className="admin-input"
            value={query}
            disabled={disabled}
            placeholder="חיפוש לפי שם, טלפון, אימייל או עסק"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              setOpen(true);
              void search(query);
            }}
            onBlur={() => setTimeout(() => setOpen(false), 200)}
          />
          {open && results.length > 0 ? (
            <ul className="admin-lead-picker__list" role="listbox">
              {results.map((lead) => (
                <li key={lead.lead_id}>
                  <button
                    type="button"
                    className="admin-lead-picker__option"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onChange(lead.lead_id);
                      setSelectedLabel(leadLabel(lead));
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    {leadLabel(lead)}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
      <p className="admin-muted" style={{ marginTop: "0.35rem", fontSize: "0.8rem" }}>
        ניתן להריץ בדיקה גם ללא שיוך לליד. מוצגים רק לידים בסביבת הנתונים שלכם.
      </p>
    </label>
  );
}