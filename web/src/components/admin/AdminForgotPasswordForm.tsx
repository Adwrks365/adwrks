"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export function AdminForgotPasswordForm() {
  const submitting = useRef(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/forgot-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok) {
        setError(json.message ?? "לא ניתן לשלוח בקשה כעת");
      } else {
        setMessage(json.message ?? "הבקשה נשלחה.");
      }
    } catch {
      setError("בעיית תקשורת. נסו שוב.");
    } finally {
      setLoading(false);
      submitting.current = false;
    }
  }

  return (
    <form className="admin-login-form" onSubmit={onSubmit}>
      <div className="admin-field">
        <label className="admin-label" htmlFor="recover-email">
          אימייל
        </label>
        <input
          id="recover-email"
          className="admin-input admin-input--lg"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      {message ? (
        <div className="admin-alert admin-alert--info" role="status">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      ) : null}
      <button type="submit" className="admin-btn admin-btn--primary admin-btn--block" disabled={loading}>
        {loading ? "שולח..." : "שליחת קישור לאיפוס"}
      </button>
      <p className="admin-login-back">
        <Link className="admin-link" href="/admin/login/">
          חזרה להתחברות
        </Link>
      </p>
    </form>
  );
}