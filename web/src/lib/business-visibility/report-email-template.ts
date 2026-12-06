import { SITE } from "@/lib/site";
import {
  backlinkSampleRowLabel,
  backlinkSamplesHeading,
  domainAuthorityExtendedMetricsEnabled,
  referringDomainsNofollowLabel,
} from "@/lib/business-visibility/domain-authority-labels";
import type { FindingTone, ReportEmailLink, ReportEmailSnapshot } from "./report-email-snapshot";

export type ReportEmailRequester = { email: string; name: string | null };

const TONE: Record<FindingTone, { fg: string; bg: string; he: string; en: string }> = {
  positive: { fg: "#0f6b43", bg: "#e6f5ed", he: "ממצא חיובי", en: "Positive" },
  opportunity: { fg: "#8a4b00", bg: "#fff1dc", he: "הזדמנות לשיפור", en: "Opportunity" },
  unverified: { fg: "#4b5563", bg: "#eef1f5", he: "לא ניתן לאמת", en: "Not verifiable" },
  neutral: { fg: "#374151", bg: "#f3f4f6", he: "מידע", en: "Info" },
};

const INK = "#0f172a";
const MUTED = "#475569";
const LINE = "#e2e8f0";
const BRAND = "#0284c7";

function esc(text: string | null | undefined): string {
  return (text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeHref(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function formatDate(iso: string, en: boolean): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(en ? "en-GB" : "he-IL", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jerusalem",
  });
}

function badge(tone: FindingTone, en: boolean): string {
  const t = TONE[tone];
  return `<span style="display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:600;line-height:20px;color:${t.fg};background:${t.bg};white-space:nowrap;">${esc(en ? t.en : t.he)}</span>`;
}

function link(l: ReportEmailLink): string {
  const href = safeHref(l.url);
  if (!href) return esc(l.label);
  return `<a href="${esc(href)}" style="color:${BRAND};text-decoration:underline;word-break:break-word;">${esc(l.label)}</a>`;
}

function section(index: number, title: string, body: string, align: string): string {
  return `
<tr><td style="padding:0 24px 20px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${LINE};border-radius:14px;background:#ffffff;">
    <tr><td style="padding:18px 20px 6px;text-align:${align};">
      <span style="display:inline-block;width:24px;height:24px;line-height:24px;border-radius:50%;background:#e0f2fe;color:${BRAND};font-size:13px;font-weight:700;text-align:center;">${index}</span>
      <span style="font-size:18px;font-weight:700;color:${INK};padding-inline-start:8px;">${esc(title)}</span>
    </td></tr>
    <tr><td style="padding:6px 20px 18px;text-align:${align};font-size:15px;line-height:1.6;color:${INK};">${body}</td></tr>
  </table>
</td></tr>`;
}

function row(label: string, tone: FindingTone, text: string, en: boolean, extra = ""): string {
  return `<div style="padding:12px 0;border-top:1px solid ${LINE};">
  <div style="font-weight:700;margin-bottom:4px;">${esc(label)}</div>
  <div>${badge(tone, en)} <span style="color:${MUTED};">${esc(text)}</span>${extra}</div>
</div>`;
}

function muted(text: string): string {
  return `<p style="margin:0 0 8px;color:${MUTED};">${esc(text)}</p>`;
}

export function buildReportEmail(
  snap: ReportEmailSnapshot,
  audience: "user" | "team",
  requester: ReportEmailRequester,
): { subject: string; html: string; text: string } {
  const en = snap.locale === "en";
  const dir = en ? "ltr" : "rtl";
  const align = en ? "left" : "right";
  const name = snap.businessName || snap.domain;
  const date = formatDate(snap.checkedAt, en);
  const logo = `${SITE.domain}${SITE.logoFull}`;

  const subject =
    audience === "team"
      ? `${en ? "Visibility report sent" : "דוח נראות נשלח"} · ${snap.domain} · ${requester.name ? `${requester.name} · ` : ""}${requester.email}`
      : en
        ? `Your visibility report for ${name} — Adwrks 365`
        : `דוח הנראות של ${name} — Adwrks 365`;

  const sections: string[] = [];
  let n = 0;

  const summaryBody = [
    `<p style="margin:0 0 12px;font-size:16px;">${esc(snap.summary)}</p>`,
    snap.services.length
      ? muted(`${en ? "What the business offers" : "מה העסק מציע"}: ${snap.services.join(" · ")}`)
      : "",
    snap.locationLabel ? muted(`${en ? "Searched from" : "חיפוש מ"}: ${snap.locationLabel}`) : "",
    snap.organic.length
      ? muted(`${en ? "Phrases checked" : "ביטויים שנבדקו"}: ${snap.organic.map((r) => r.query).join(" · ")}`)
      : "",
    `<p style="margin:12px 0 0;font-size:13px;">${(["positive", "opportunity", "unverified"] as const).map((t) => badge(t, en)).join(" ")}</p>`,
    snap.isDemoData ? muted(en ? "Demo data — illustrative check only." : "נתוני דמו — להמחשה בלבד.") : "",
  ].join("");
  sections.push(section(++n, en ? "Visibility summary" : "סיכום הנראות", summaryBody, align));

  if (snap.organic.length) {
    sections.push(
      section(
        ++n,
        en ? "Google organic results" : "תוצאות אורגניות בגוגל",
        (snap.organicSamplingNote ? muted(snap.organicSamplingNote) : "") +
          snap.organic
            .map((r) =>
              row(r.query, r.tone, r.text, en, safeHref(r.url) ? ` · ${link({ label: en ? "View page" : "לעמוד", url: r.url! })}` : ""),
            )
            .join(""),
        align,
      ),
    );
    sections.push(
      section(
        ++n,
        en ? "Google AI overviews" : "סקירות AI בגוגל",
        (snap.aiOverviewSummary ? muted(snap.aiOverviewSummary) : "") +
          snap.aiOverviews
            .map((r) =>
              row(r.query, r.tone, r.text, en, safeHref(r.url) ? ` · ${link({ label: en ? "Cited page" : "העמוד שצוטט", url: r.url! })}` : ""),
            )
            .join(""),
        align,
      ),
    );
  }

  if (snap.openAi) {
    const answers = snap.openAi.answers
      .map((a) => {
        const businesses = a.businesses.length
          ? `<div style="margin-top:8px;">${a.businesses
              .map(
                (b) =>
                  `<div style="padding:6px 0;"><strong>${esc(b.name)}</strong>${b.detail ? `<br><span style="color:${MUTED};">${esc(b.detail)}</span>` : ""}${
                    b.links.length ? `<br><span style="font-size:13px;">${b.links.map(link).join(" · ")}</span>` : ""
                  }</div>`,
              )
              .join("")}</div>`
          : "";
        const sources = a.sources.length
          ? `<div style="margin-top:8px;font-size:13px;color:${MUTED};">${en ? "Sources" : "מקורות"}:<br>${a.sources.map(link).join("<br>")}</div>`
          : "";
        const kind = a.kind === "brand" ? (en ? "Question by business name" : "שאלה לפי שם העסק") : en ? "Customer question" : "שאלת לקוח";
        return `<div style="padding:12px 0;border-top:1px solid ${LINE};">
  <div style="font-size:12px;color:${MUTED};">${esc(kind)}</div>
  <div style="font-weight:700;margin-bottom:4px;">${esc(a.query)}</div>
  <div>${badge(a.tone, en)} <span style="color:${MUTED};">${esc(a.status)}</span></div>
  ${a.teaser ? `<p style="margin:8px 0 0;">${esc(a.teaser)}</p>` : ""}${
          a.evidenceExcerpt
            ? `<p style="margin:8px 0 0;font-size:13px;color:${MUTED};"><strong>${esc(en ? "From the AI answer" : "מתוך תשובת ה־AI")}:</strong> ${esc(a.evidenceExcerpt)}</p>`
            : ""
        }${businesses}${sources}
</div>`;
      })
      .join("");
    sections.push(section(++n, en ? "OpenAI answers" : "תשובות OpenAI", muted(snap.openAi.headline) + answers, align));
  }

  const webMentionSummary = snap.publicProfileSearchCompleted
    ? en
      ? `Web mentions: ${snap.profileCounts.externalWebMentions}`
      : `אזכורי רשת: ${snap.profileCounts.externalWebMentions}`
    : en
      ? "Web mentions: could not complete this check"
      : "אזכורי רשת: לא ניתן היה להשלים את הבדיקה";

  const profileCountsLine =
    snap.profileCounts.linkedFromSite + snap.profileCounts.verifiedPublicMentions + snap.profileCounts.possibleMatches > 0 ||
    !snap.publicProfileSearchCompleted
      ? muted(
          en
            ? `Linked from site: ${snap.profileCounts.linkedFromSite} · Verified in public search: ${snap.profileCounts.verifiedPublicMentions} · ${webMentionSummary} · Possible matches: ${snap.profileCounts.possibleMatches}`
            : `קישורים מהאתר: ${snap.profileCounts.linkedFromSite} · אומתו בחיפוש ציבורי: ${snap.profileCounts.verifiedPublicMentions} · ${webMentionSummary} · התאמות אפשריות: ${snap.profileCounts.possibleMatches}`,
        )
      : muted(webMentionSummary);

  const profilesProfilesBody =
    (snap.publicProfileSearchPartial
      ? muted(
          en
            ? "This check completed partially — one public search query did not return usable results."
            : "הבדיקה הושלמה באופן חלקי — שאילתת חיפוש ציבורית אחת לא החזירה תוצאות שמישות.",
        )
      : "") +
    profileCountsLine +
    (snap.profiles.length
      ? snap.profiles
          .map((p) =>
            row(
              p.platform,
              p.tone,
              `${p.statusLabel} — ${p.text}`,
              en,
              safeHref(p.url) ? ` · ${link({ label: en ? "Open profile" : "פתיחת פרופיל", url: p.url! })}` : "",
            ),
          )
          .join("")
      : muted(en ? "No confirmed profiles in this check." : "לא נמצאו פרופילים מאומתים בבדיקה זו.")) +
    (snap.externalWebMentions.length
      ? `<div style="margin-top:14px;padding-top:10px;border-top:1px solid ${LINE};"><strong>${esc(
          en ? "Verified web mentions" : "אזכורי רשת מאומתים",
        )}</strong>${snap.externalWebMentions
          .map((m) => {
            const title = m.title ? ` — ${esc(m.title)}` : "";
            const href = safeHref(m.url)
              ? ` · ${link({ label: en ? "Open mention" : "פתיחת האזכור", url: m.url! })}`
              : "";
            return row(esc(m.source) + title, "positive", en ? "Verified in public search" : "אומת בחיפוש ציבורי", en, href);
          })
          .join("")}</div>`
      : !snap.publicProfileSearchCompleted
        ? muted(en ? "Web mentions: could not complete this check" : "אזכורי רשת: לא ניתן היה להשלים את הבדיקה")
        : "") +
    (snap.possibleProfiles.length
      ? `<div style="margin-top:12px;padding-top:10px;border-top:1px dashed ${LINE};"><strong>${
          en ? "Possible matches (review manually)" : "התאמות אפשריות (כדאי לבדוק ידנית)"
        }</strong>${snap.possibleProfiles
          .map((p) =>
            row(
              p.platform,
              p.tone,
              `${p.statusLabel} — ${p.text}`,
              en,
              safeHref(p.url) ? ` · ${link({ label: en ? "Open link" : "פתיחת קישור", url: p.url! })}` : "",
            ),
          )
          .join("")}</div>`
      : "");

  let domainAuthorityBody = "";
  if (snap.domainAuthority) {
    const da = snap.domainAuthority;
    const sampleProvider = snap.isDemoData ? "mock" : (da.provider ?? undefined);
    const metrics: string[] = [];
    if (da.rank != null) {
      metrics.push(
        en ? `Domain rank: <strong dir="ltr">${da.rank}</strong> / 100` : `סמכות האתר: <strong dir="ltr">${da.rank}</strong> / 100`,
      );
    }
    if (da.backlinks != null) {
      metrics.push(en ? `Inbound links: <strong dir="ltr">${da.backlinks}</strong>` : `קישורים נכנסים: <strong dir="ltr">${da.backlinks}</strong>`);
    }
    if (da.referringDomains != null) {
      metrics.push(
        en
          ? `Referring domains: <strong dir="ltr">${da.referringDomains}</strong>`
          : `דומיינים מקשרים: <strong dir="ltr">${da.referringDomains}</strong>`,
      );
    }
    if (domainAuthorityExtendedMetricsEnabled() && da.dofollow != null) {
      metrics.push(en ? `Dofollow backlinks: <strong dir="ltr">${da.dofollow}</strong>` : `קישורי dofollow: <strong dir="ltr">${da.dofollow}</strong>`);
    }
    if (domainAuthorityExtendedMetricsEnabled() && da.nofollow != null) {
      metrics.push(en ? `Nofollow backlinks: <strong dir="ltr">${da.nofollow}</strong>` : `קישורי nofollow: <strong dir="ltr">${da.nofollow}</strong>`);
    }
    if (domainAuthorityExtendedMetricsEnabled() && da.referringDomainsNofollow != null) {
      const label = referringDomainsNofollowLabel(en ? "en" : "he");
      metrics.push(`${label}: <strong dir="ltr">${da.referringDomainsNofollow}</strong>`);
    }
    if (domainAuthorityExtendedMetricsEnabled() && da.spamScore != null) {
      metrics.push(en ? `Spam score: <strong dir="ltr">${da.spamScore}</strong>` : `ציון ספאם: <strong dir="ltr">${da.spamScore}</strong>`);
    }
    const samples =
      domainAuthorityExtendedMetricsEnabled() && da.sampleLinks.length > 0
        ? `<div style="margin-top:10px;font-size:13px;"><div style="color:${INK};font-weight:600;margin-bottom:4px;">${esc(
            backlinkSamplesHeading(en ? "en" : "he", sampleProvider),
          )}</div>${da.sampleLinks
            .map(
              (l) =>
                `<div style="margin:6px 0;" dir="ltr"><span style="color:${MUTED};">${esc(l.source)} → ${esc(l.target)}</span> · ${esc(
                  backlinkSampleRowLabel(en ? "en" : "he", l.dofollow, sampleProvider),
                )}</div>`,
            )
            .join("")}</div>`
        : "";
    domainAuthorityBody =
      `<div style="margin-top:14px;padding-top:12px;border-top:1px solid ${LINE};">` +
      muted(da.note) +
      (da.available && metrics.length
        ? `<ul style="margin:8px 0 0;padding-${align === "right" ? "right" : "left"}:18px;">${metrics.map((m) => `<li>${m}</li>`).join("")}</ul>`
        : "") +
      samples +
      `</div>`;
  }

  sections.push(
    section(
      ++n,
      en ? "Business presence online" : "נוכחות העסק באינטרנט",
      profilesProfilesBody + domainAuthorityBody,
      align,
    ),
  );

  sections.push(
    section(
      ++n,
      en ? "Site health" : "תקינות האתר",
      (snap.siteHealth.score != null
        ? `<p style="margin:0 0 6px;font-size:28px;font-weight:700;color:${INK};" dir="ltr">${snap.siteHealth.score}<span style="font-size:15px;color:${MUTED};"> / 100</span></p>`
        : "") + muted(snap.siteHealth.pagesLine),
      align,
    ),
  );

  if (snap.recommendations.length) {
    sections.push(
      section(
        ++n,
        en ? "Improvement opportunities" : "הזדמנויות לשיפור",
        snap.recommendations
          .map(
            (r, i) => `<div style="padding:12px 0;border-top:1px solid ${LINE};">
  <div style="font-weight:700;">${i + 1}. ${esc(r.title)}</div>
  <div style="font-size:13px;color:${MUTED};margin-top:2px;">${esc(r.priority)}</div>
  <div style="color:${MUTED};margin-top:4px;"><strong>${en ? "What we found" : "מה מצאנו?"}</strong> ${esc(r.saw)}</div>
  <div style="margin-top:4px;"><strong>${en ? "What to do next" : "מה כדאי לעשות?"}</strong> ${esc(r.action)}</div>
  ${safeHref(r.url) ? `<div style="margin-top:4px;font-size:13px;">${link({ label: r.url!, url: r.url! })}</div>` : ""}
</div>`,
          )
          .join(""),
        align,
      ),
    );
  }

  const teamBlock =
    audience === "team"
      ? `<tr><td style="padding:0 24px 20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;"><tr><td style="padding:14px 18px;text-align:${align};font-size:14px;line-height:1.6;color:${INK};">
<strong>${en ? "Report requested by" : "פרטי המבקש/ת"}</strong><br>
${requester.name ? `${en ? "Name" : "שם"}: ${esc(requester.name)}<br>` : ""}${en ? "Email" : "אימייל"}: <a href="mailto:${esc(requester.email)}" style="color:${BRAND};">${esc(requester.email)}</a><br>
${en ? "Site" : "אתר"}: ${esc(snap.domain)} · ${en ? "Report ID" : "מזהה דוח"}: <span dir="ltr">${esc(snap.checkId)}</span>
</td></tr></table></td></tr>`
      : "";

  const cta = `<tr><td style="padding:4px 24px 28px;text-align:center;">
  <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:${INK};">${
    en ? "Want more customers to find your business on Google and AI?" : "רוצים שיותר לקוחות ימצאו את העסק שלכם בגוגל וב־AI?"
  }</p>
  <a href="${esc(`${SITE.domain}${en ? "/en/contact-us/" : "/contact/"}`)}" style="display:inline-block;padding:12px 26px;border-radius:999px;background:${BRAND};color:#ffffff;font-weight:700;text-decoration:none;font-size:15px;">${
    en ? "Get advice and recommendations" : "קבלו ייעוץ והמלצות לקידום העסק"
  }</a>
  <p style="margin:12px 0 0;font-size:13px;color:${MUTED};">${esc(SITE.phoneDisplay)} · <a href="mailto:${esc(SITE.email)}" style="color:${MUTED};">${esc(SITE.email)}</a></p>
</td></tr>`;

  const html = `<!doctype html>
<html lang="${en ? "en" : "he"}" dir="${dir}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,'Segoe UI',Helvetica,sans-serif;" dir="${dir}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#f8fafc;border-radius:18px;overflow:hidden;" dir="${dir}">
  <tr><td style="padding:24px 24px 8px;text-align:${align};">
    <img src="${esc(logo)}" alt="Adwrks 365" width="140" style="display:inline-block;max-width:140px;height:auto;border:0;">
  </td></tr>
  <tr><td style="padding:8px 24px 20px;text-align:${align};">
    <p style="margin:0;font-size:13px;color:${BRAND};font-weight:700;">${en ? "Visibility report" : "דוח נראות"}</p>
    <h1 style="margin:4px 0 6px;font-size:24px;line-height:1.3;color:${INK};">${esc(name)}</h1>
    <p style="margin:0;font-size:14px;color:${MUTED};"><span dir="ltr">${esc(snap.domain)}</span> · ${en ? "Checked" : "נבדק"}: ${esc(date)}</p>
  </td></tr>
  ${teamBlock}
  ${sections.join("")}
  ${cta}
  <tr><td style="padding:16px 24px 24px;text-align:center;font-size:12px;line-height:1.6;color:#94a3b8;border-top:1px solid ${LINE};">
    ${
      en
        ? "This report reflects the results received at the time of the check. Search results change by location, device and time."
        : "הדוח משקף את התוצאות שהתקבלו בזמן הבדיקה. תוצאות החיפוש משתנות לפי מיקום, מכשיר וזמן."
    }<br>Adwrks 365 · ${esc(SITE.domain.replace(/^https?:\/\//, ""))}
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    `${en ? "Visibility report" : "דוח נראות"}: ${name} (${snap.domain})`,
    `${en ? "Checked" : "נבדק"}: ${date}`,
    audience === "team" ? `${en ? "Requested by" : "מבקש/ת"}: ${requester.name ?? "—"} <${requester.email}>` : "",
    "",
    snap.summary,
    snap.services.length ? `${en ? "What the business offers" : "מה העסק מציע"}: ${snap.services.join(", ")}` : "",
    "",
    ...snap.organic.map((r) => `${en ? "Google" : "גוגל"} · ${r.query}: ${r.text}`),
    ...snap.aiOverviews.map((r) => `${en ? "AI overview" : "סקירת AI"} · ${r.query}: ${r.text}`),
    ...(snap.openAi?.answers ?? []).map((a) => `OpenAI · ${a.query}: ${a.status}`),
    "",
    ...snap.recommendations.map((r, i) => `${i + 1}. ${r.title} — ${r.action}`),
  ]
    .filter((l, i, all) => l !== "" || all[i - 1] !== "")
    .join("\n");

  return { subject, html, text };
}
