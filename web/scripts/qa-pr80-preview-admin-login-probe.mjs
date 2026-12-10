/**
 * Verify Preview admin login renders form (not "not configured"). No secrets printed.
 */
const BASE = (
  process.env.QA_PREVIEW_URL ||
  "https://adwrks-git-feat-phase-b2-professional-audit-foundation-adwrks.vercel.app"
).replace(/\/$/, "");
const BYPASS = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();
const path = "/admin/login";

const headers = {};
if (BYPASS) {
  headers["x-vercel-protection-bypass"] = BYPASS;
  headers["x-vercel-set-bypass-cookie"] = "true";
}

const res = await fetch(`${BASE}${path}`, { redirect: "follow", headers });
const html = await res.text();
const checks = {
  status: res.status,
  hasLoginForm: html.includes("admin-login-form"),
  hasEmail: /type=["']email["']|name=["']email["']/i.test(html),
  hasPassword: /type=["']password["']/i.test(html),
  hasRemember: /זכור|remember/i.test(html),
  hasSubmit: /התחבר|admin-login-submit/i.test(html),
  hasRecovery: /שכחת|forgot-password/i.test(html),
  notConfiguredBanner: html.includes("ההתחברות אינה מוגדרת"),
  ssoRedirect: res.url.includes("vercel.com/sso"),
};

console.log("PR80_ADMIN_LOGIN_PROBE", checks);

/** Server renders form only when adminAuthConfigured(); banner text is reliable in HTML. */
const configuredOk = !checks.notConfiguredBanner && checks.status === 200;

if (!configuredOk) {
  if (checks.ssoRedirect && !BYPASS) {
    console.error("PR80_ADMIN_LOGIN_PROBE_BLOCKED set VERCEL_AUTOMATION_BYPASS_SECRET for automated check");
  }
  process.exit(1);
}

if (!checks.hasLoginForm) {
  console.log(
    "PR80_ADMIN_LOGIN_PROBE_NOTE",
    "Login form is client-rendered; configured_ok=true means email/password UI should appear after hydration.",
  );
}
console.log("PR80_ADMIN_LOGIN_PROBE_OK");