"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  persistAdminLoginRememberPrefs,
  readAdminLoginRememberPrefs,
} from "@/lib/admin/admin-login-remember";
import { AdminPasswordField } from "./AdminPasswordField";

const LOGIN_ERRORS: Record<number, string> = {
  400: "נא למלא אימייל וסיסמה תקינים.",
  401: "אימייל או סיסמה שגויים. נסו שוב או פנו למנהל המערכת.",
  403: "אין הרשאה להתחבר מהסביבה הזו.",
  429: "יותר מדי ניסיונות. המתינו מספר דקות ונסו שוב.",
  503: "המערכת אינה זמינה כרגע. נסו שוב מאוחר יותר.",
};

export function AdminLoginForm({ passwordRecoveryEnabled }: { passwordRecoveryEnabled: boolean }) {
  const submitting = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const prefs = readAdminLoginRememberPrefs();
    if (!prefs) return;
    if (prefs.email) setEmail(prefs.email);
    setRememberMe(prefs.rememberMe);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login/", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setError(LOGIN_ERRORS[res.status] ?? json.message ?? "התחברות נכשלה");
        setLoading(false);
        submitting.current = false;
        return;
      }
      persistAdminLoginRememberPrefs({ email, rememberMe });
      window.location.assign("/admin/");
      return;
    } catch {
      setError("בעיית תקשורת. בדקו את החיבור ונסו שוב.");
      setLoading(false);
      submitting.current = false;
    }
  }

  return (
    <form
      className="admin-login-form"
      method="post"
      action="/api/admin/login/"
      onSubmit={onSubmit}
      noValidate
      autoComplete="on"
      id="admin-login-form"
    >
      <div className="admin-field">
        <label className="admin-label" htmlFor="admin-login-email">
          אימייל
        </label>
        <input
          id="admin-login-email"
          className="admin-input admin-input--lg"
          type="email"
          name="email"
          autoComplete="username"
          inputMode="email"
          placeholder="name@company.co.il"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading}
        />
      </div>
      <AdminPasswordField
        id="admin-login-password"
        name="password"
        label="סיסמה"
        autoComplete="current-password"
        placeholder="הזינו את הסיסמה"
        value={password}
        onChange={setPassword}
        required
        disabled={loading}
      />
      <div className="admin-login-row">
        <label className="admin-check">
          <input
            type="checkbox"
            name="rememberMe"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={loading}
          />
          <span>זכור אותי</span>
        </label>
        {passwordRecoveryEnabled ? (
          <Link className="admin-link" href="/admin/forgot-password/" prefetch={false}>
            שכחתי סיסמה
          </Link>
        ) : null}
      </div>
      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          <span className="admin-alert__icon" aria-hidden>
            !
          </span>
          <span>{error}</span>
        </div>
      ) : null}
      <button type="submit" className="admin-btn admin-btn--primary admin-btn--block" disabled={loading}>
        {loading ? (
          <span className="admin-btn__loading">
            <span className="admin-spinner" aria-hidden />
            מתחבר...
          </span>
        ) : (
          "התחברות"
        )}
      </button>
    </form>
  );
}