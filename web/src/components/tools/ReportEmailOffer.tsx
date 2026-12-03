"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { PrivacyConsent } from "@/components/forms/PrivacyConsent";
import type { ReportEmailSnapshot } from "@/lib/business-visibility/report-email-snapshot";

type SendState = "idle" | "sending" | "sent" | "error";

type Props = {
  locale: "he" | "en";
  snapshot: ReportEmailSnapshot;
  token: string;
  /** Element at the end of the report; reaching it may show the popup once. */
  endRef: RefObject<HTMLElement | null>;
};

const POPUP_ARM_DELAY_MS = 4000;

function popupKey(checkId: string): string {
  return `bv-report-email-popup:${checkId}`;
}

function sentKey(checkId: string): string {
  return `bv-report-email-sent:${checkId}`;
}

function readSession(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeSession(key: string): void {
  try {
    window.sessionStorage.setItem(key, "1");
  } catch {
    /* private mode — popup may show again on reload */
  }
}

export function ReportEmailOffer({ locale, snapshot, token, endRef }: Props) {
  const en = locale === "en";
  const [state, setState] = useState<SendState>(() => (readSession(sentKey(snapshot.checkId)) ? "sent" : "idle"));
  const [error, setError] = useState("");
  const [inlineOpen, setInlineOpen] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const sending = useRef(false);
  const checkId = snapshot.checkId;


  useEffect(() => {
    if (state === "sent" || inlineOpen || readSession(popupKey(checkId))) return;
    let armed = false;
    const show = () => {
      if (!armed || readSession(popupKey(checkId))) return;
      writeSession(popupKey(checkId));
      setPopupOpen(true);
      cleanup();
    };
    const armTimer = window.setTimeout(() => {
      armed = true;
    }, POPUP_ARM_DELAY_MS);

    const observer =
      typeof IntersectionObserver !== "undefined" && endRef.current
        ? new IntersectionObserver((entries) => {
            if (entries.some((e) => e.isIntersecting)) show();
          }, { threshold: 0.6 })
        : null;
    if (observer && endRef.current) observer.observe(endRef.current);

    const desktop = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
    const onMouseOut = (e: MouseEvent) => {
      if (e.clientY <= 0 && !e.relatedTarget) show();
    };
    if (desktop) document.addEventListener("mouseout", onMouseOut);

    function cleanup() {
      window.clearTimeout(armTimer);
      observer?.disconnect();
      document.removeEventListener("mouseout", onMouseOut);
    }
    return cleanup;
  }, [checkId, endRef, inlineOpen, state]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || state === "sent") return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    sending.current = true;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/visibility-report-email/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          snapshot,
          token,
          email: String(data.get("email") ?? ""),
          name: String(data.get("name") ?? ""),
          privacyConsent: data.get("privacyConsent") === "on",
          website: String(data.get("website") ?? ""),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (!res.ok || !json.ok) {
        setState("error");
        setError(
          json.message === "invalid_email"
            ? en
              ? "Please enter a valid email address."
              : "נא להזין כתובת אימייל תקינה."
            : json.message === "invalid_report"
              ? en
                ? "This report has expired. Run the check again to email it."
                : "תוקף הדוח פג. הריצו את הבדיקה שוב כדי לשלוח אותו במייל."
              : en
                ? "The email could not be sent right now. Please try again in a few minutes."
                : "לא הצלחנו לשלוח את המייל כרגע. נסו שוב בעוד כמה דקות.",
        );
        return;
      }
      writeSession(sentKey(checkId));
      writeSession(popupKey(checkId));
      setState("sent");
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "visibility_report_email", page_locale: locale });
    } catch {
      setState("error");
      setError(en ? "The email could not be sent right now." : "לא הצלחנו לשלוח את המייל כרגע.");
    } finally {
      sending.current = false;
    }
  }

  const confirmation = (
    <p className="site-check-email-sent" role="status">
      {en
        ? "The report is on its way to your inbox. If it doesn't arrive within a few minutes, check the spam folder."
        : "הדוח בדרך לתיבת המייל שלכם. אם הוא לא מגיע תוך כמה דקות, כדאי לבדוק בתיקיית הספאם."}
    </p>
  );

  return (
    <>
      <div className="site-check-email-cta" data-email-state={state}>
        {state === "sent" ? (
          confirmation
        ) : inlineOpen ? (
          <EmailForm locale={locale} state={state} error={error} onSubmit={onSubmit} idPrefix="inline" />
        ) : (
          <>
            <p className="site-check-email-cta-text">
              {en
                ? "Keep the full report — with the phrases, findings, sources and recommendations."
                : "שמרו את הדוח המלא — עם הביטויים, הממצאים, המקורות וההמלצות."}
            </p>
            <button
              type="button"
              className="btn btn-primary site-check-action-btn site-check-email-cta-btn"
              onClick={() => {
                setInlineOpen(true);
                setPopupOpen(false);
              }}
            >
              {en ? "Get the report by email" : "קבלו את הדוח במייל"}
            </button>
          </>
        )}
      </div>

      {popupOpen && !inlineOpen
        ? createPortal(
            <aside
              className="site-check-email-popup"
              dir={en ? "ltr" : "rtl"}
              role="dialog"
              aria-modal="false"
              aria-labelledby="site-check-email-popup-title"
              data-testid="report-email-popup"
            >
              <button
                type="button"
                className="site-check-email-popup-close"
                aria-label={en ? "Close" : "סגירה"}
                onClick={() => setPopupOpen(false)}
              >
                ×
              </button>
              <p id="site-check-email-popup-title" className="site-check-email-popup-title">
                {en ? "Want this report in your inbox?" : "רוצים את הדוח במייל?"}
              </p>
              {state === "sent" ? (
                confirmation
              ) : (
                <EmailForm locale={locale} state={state} error={error} onSubmit={onSubmit} idPrefix="popup" compact />
              )}
            </aside>,
            document.body,
          )
        : null}
    </>
  );
}

function EmailForm({
  locale,
  state,
  error,
  onSubmit,
  idPrefix,
  compact,
}: {
  locale: "he" | "en";
  state: SendState;
  error: string;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  idPrefix: string;
  compact?: boolean;
}) {
  const en = locale === "en";
  const uid = useId();
  const id = (name: string) => `report-email-${idPrefix}-${name}-${uid}`;
  return (
    <form className={`site-check-email-form${compact ? " site-check-email-form--compact" : ""}`} onSubmit={onSubmit} noValidate>
      <div className="site-check-email-fields">
        <div>
          <label htmlFor={id("email")}>{en ? "Email" : "אימייל"}</label>
          <input id={id("email")} name="email" type="email" required autoComplete="email" dir="ltr" />
        </div>
        {!compact ? (
          <div>
            <label htmlFor={id("name")}>{en ? "Name (optional)" : "שם (לא חובה)"}</label>
            <input id={id("name")} name="name" type="text" autoComplete="name" />
          </div>
        ) : null}
      </div>
      <PrivacyConsent id={id("privacy")} locale={locale} purpose="report-email" />
      <div className="hidden" aria-hidden="true">
        <label htmlFor={id("website")}>Website</label>
        <input id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {state === "error" && error ? (
        <p className="site-check-alert site-check-alert--error" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary site-check-action-btn" disabled={state === "sending"}>
        {state === "sending" ? (en ? "Sending…" : "שולחים…") : en ? "Send me the report" : "שלחו לי את הדוח"}
      </button>
    </form>
  );
}
