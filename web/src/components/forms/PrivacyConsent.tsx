import Link from "next/link";
import type { Locale } from "@/i18n/routing";

type PrivacyConsentProps = {
  id: string;
  locale?: Locale;
  /** "report-email": consent covers receiving the report, not being contacted by phone. */
  purpose?: "contact" | "report-email";
};

export function PrivacyConsent({ id, locale = "he", purpose = "contact" }: PrivacyConsentProps) {
  const policyHref = locale === "en" ? "/en/privacy-policy/" : "/privacy-policy/";

  if (purpose === "report-email") {
    return (
      <label className="privacy-consent" htmlFor={id}>
        <input id={id} name="privacyConsent" type="checkbox" value="on" required />
        {locale === "en" ? (
          <span>
            I agree to the{" "}
            <Link href={policyHref} className="privacy-consent-link">
              privacy policy
            </Link>{" "}
            and to receiving this report by email. A copy is also sent to the Adwrks 365 team.
          </span>
        ) : (
          <span>
            אני מאשר/ת את{" "}
            <Link href={policyHref} className="privacy-consent-link">
              מדיניות הפרטיות
            </Link>{" "}
            ומסכים/ה לקבל את הדוח במייל. עותק נשלח גם לצוות Adwrks 365.
          </span>
        )}
      </label>
    );
  }

  if (locale === "en") {
    return (
      <label className="privacy-consent" htmlFor={id}>
        <input id={id} name="privacyConsent" type="checkbox" value="on" required />
        <span>
          I agree to the{" "}
          <Link href={policyHref} className="privacy-consent-link">
            privacy policy
          </Link>{" "}
          and consent to being contacted using the details I provided.
        </span>
      </label>
    );
  }

  return (
    <label className="privacy-consent" htmlFor={id}>
      <input id={id} name="privacyConsent" type="checkbox" value="on" required />
      <span>
        אני מאשר/ת את{" "}
        <Link href={policyHref} className="privacy-consent-link">
          מדיניות הפרטיות
        </Link>{" "}
        ומסכים/ה לשימוש בפרטים שמסרתי לצורך יצירת קשר.
      </span>
    </label>
  );
}
