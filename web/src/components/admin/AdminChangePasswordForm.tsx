"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { adminMutate } from "./admin-fetch";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPasswordField } from "./AdminPasswordField";

export function AdminChangePasswordForm() {
  const submitting = useRef(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (next !== confirm) {
      setError("הסיסמאות החדשות אינן תואמות");
      return;
    }
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError(null);
    setMsg(null);
    const res = await adminMutate(
      "/api/admin/change-password/",
      { currentPassword: current, newPassword: next },
      "POST",
    );
    const json = (await res.json()) as { ok?: boolean; message?: string };
    setLoading(false);
    submitting.current = false;
    if (!res.ok || !json.ok) {
      setError(json.message ?? "עדכון הסיסמה נכשל");
      return;
    }
    setMsg(json.message ?? "הסיסמה עודכנה");
    setCurrent("");
    setNext("");
    setConfirm("");
  }

  return (
    <div className="admin-page">
      <AdminPageHeader title="שינוי סיסמה" subtitle="הזינו את הסיסמה הנוכחית ולאחר מכן סיסמה חדשה." />
      <div className="admin-panel">
      <form className="admin-login-form" onSubmit={onSubmit}>
        <AdminPasswordField
          label="סיסמה נוכחית"
          autoComplete="current-password"
          value={current}
          onChange={setCurrent}
          required
        />
        <AdminPasswordField
          label="סיסמה חדשה"
          autoComplete="new-password"
          value={next}
          onChange={setNext}
          required
          minLength={8}
        />
        <AdminPasswordField
          label="אימות סיסמה חדשה"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          required
          minLength={8}
        />
        {msg ? (
          <div className="admin-alert admin-alert--info" role="status">
            {msg}
          </div>
        ) : null}
        {error ? (
          <div className="admin-alert admin-alert--error" role="alert">
            {error}
          </div>
        ) : null}
        <button type="submit" className="admin-btn admin-btn--primary" disabled={loading}>
          {loading ? "שומר..." : "עדכון סיסמה"}
        </button>
        <p className="admin-login-back">
          <Link className="admin-link" href="/admin/account/">
            חזרה לחשבון
          </Link>
        </p>
      </form>
      </div>
    </div>
  );
}