"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const json = (await res.json()) as { ok?: boolean; message?: string };
    setLoading(false);
    if (!res.ok || !json.ok) {
      setError(json.message ?? "התחברות נכשלה");
      return;
    }
    router.replace("/admin/");
    router.refresh();
  }

  return (
    <form className="admin-login-form" onSubmit={onSubmit} noValidate>
      <div className="admin-field">
        <label className="admin-label" htmlFor="admin-login-email">
          אימייל
        </label>
        <input
          id="admin-login-email"
          className="admin-input admin-input--lg"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="admin-field">
        <label className="admin-label" htmlFor="admin-login-password">
          סיסמה
        </label>
        <input
          id="admin-login-password"
          className="admin-input admin-input--lg"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      ) : null}
      <button type="submit" className="admin-btn admin-btn--primary admin-btn--block" disabled={loading}>
        {loading ? "מתחבר..." : "התחברות"}
      </button>
    </form>
  );
}