"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createAdminBrowserClient } from "@/lib/admin/admin-browser-client";
import { AdminPasswordField } from "./AdminPasswordField";

export function AdminResetPasswordForm({ linkError }: { linkError?: boolean }) {
  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(linkError);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    let mounted = true;
    try {
      const supabase = createAdminBrowserClient();
      const { data: sub } = supabase.auth.onAuthStateChange((event) => {
        if (!mounted) return;
        if (event === "PASSWORD_RECOVERY") setReady(true);
      });
      void supabase.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        if (data.session) setReady(true);
      });
      return () => {
        mounted = false;
        sub.subscription.unsubscribe();
      };
    } catch {
      setExpired(true);
    }
    return undefined;
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("הסיסמאות אינן תואמות");
      return;
    }
    if (password.length < 8) {
      setError("הסיסמה חייבת להכיל לפחות 8 תווים");
      return;
    }
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError(null);
    try {
      const supabase = createAdminBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError("לא ניתן לעדכן את הסיסמה. ייתכן שהקישור פג תוקף.");
        return;
      }
      await supabase.auth.signOut();
      setDone(true);
    } catch {
      setError("בעיית תקשורת. נסו שוב.");
    } finally {
      setLoading(false);
      submitting.current = false;
    }
  }

  if (done) {
    return (
      <div className="admin-alert admin-alert--info" role="status">
        הסיסמה עודכנה.{" "}
        <Link className="admin-link" href="/admin/login/">
          התחברו מחדש
        </Link>
      </div>
    );
  }

  if (expired) {
    return (
      <div className="admin-alert admin-alert--error" role="alert">
        הקישור אינו תקף או שפג תוקפו.{" "}
        <Link className="admin-link" href="/admin/forgot-password/">
          בקשו קישור חדש
        </Link>
      </div>
    );
  }

  if (!ready) {
    return <p className="admin-lead">מאמתים קישור… אם לא הופיע טופס, ייתכן שהקישור פג תוקף.</p>;
  }

  return (
    <form className="admin-login-form" onSubmit={onSubmit}>
      <AdminPasswordField
        label="סיסמה חדשה"
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        required
        minLength={8}
      />
      <AdminPasswordField
        label="אימות סיסמה"
        autoComplete="new-password"
        value={confirm}
        onChange={setConfirm}
        required
        minLength={8}
      />
      {error ? (
        <div className="admin-alert admin-alert--error" role="alert">
          {error}
        </div>
      ) : null}
      <button type="submit" className="admin-btn admin-btn--primary admin-btn--block" disabled={loading}>
        {loading ? "שומר..." : "שמירת סיסמה חדשה"}
      </button>
    </form>
  );
}