/**
 * Post-release smoke — production adwrks.co.il (no forms, no paid APIs).
 */
import assert from "node:assert/strict";

const BASE = "https://adwrks.co.il";
const results = [];

async function headOrGet(path, opts = {}) {
  const url = `${BASE}${path}`;
  const method = opts.method ?? "GET";
  const res = await fetch(url, {
    method,
    redirect: opts.follow === false ? "manual" : "follow",
    headers: opts.headers,
  });
  const text = method === "HEAD" ? "" : await res.text();
  return { url, status: res.status, headers: res.headers, text: text.slice(0, 200_000) };
}

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  if (!ok) console.error("PROD_SMOKE_FAIL", name, detail);
}

const homeHe = await headOrGet("/");
record("home_he_200", homeHe.status === 200, homeHe.status);

const homeEn = await headOrGet("/en/");
record("home_en_200", homeEn.status === 200, homeEn.status);

const adminRoot = await headOrGet("/admin/", { follow: false });
record(
  "admin_root_redirect_login",
  adminRoot.status === 302 || adminRoot.status === 307,
  adminRoot.status,
);
const loc = adminRoot.headers.get("location") ?? "";
record("admin_redirect_to_login", /\/admin\/login/i.test(loc), loc.slice(0, 80));

const adminLogin = await headOrGet("/admin/login/");
record("admin_login_200", adminLogin.status === 200, adminLogin.status);
record(
  "admin_login_has_form",
  /admin-login-form|התחברות/i.test(adminLogin.text),
  "form markers",
);

const forgot = await headOrGet("/admin/forgot-password/");
record("admin_forgot_200", forgot.status === 200, forgot.status);
record(
  "admin_forgot_enabled",
  !/שחזור סיסמה אינו זמין/i.test(forgot.text),
  "recovery UI expected enabled",
);

const dashApi = await headOrGet("/api/admin/dashboard/");
record("admin_api_unauth", dashApi.status === 401 || dashApi.status === 403, dashApi.status);

const robots = adminLogin.headers.get("x-robots-tag") ?? "";
record(
  "admin_noindex_header",
  /noindex/i.test(robots) || adminLogin.text.includes("noindex"),
  robots || "meta",
);

const loginLogout = await headOrGet("/api/admin/logout/", { method: "POST", follow: false });
record(
  "logout_no_store",
  /no-store|no-cache/i.test(loginLogout.headers.get("cache-control") ?? ""),
  loginLogout.headers.get("cache-control"),
);

const seoFocus = await headOrGet("/%D7%91%D7%93%D7%99%D7%A7%D7%AA-%D7%90%D7%AA%D7%A8/?focus=seo");
record("campaign_seo_focus_200", seoFocus.status === 200, seoFocus.status);

const sitemap = await headOrGet("/sitemap.xml");
record("sitemap_200", sitemap.status === 200, sitemap.status);
record("sitemap_has_url", sitemap.text.includes("https://adwrks.co.il"), "urlset");

const ghost = await headOrGet("/this-path-should-404-pr74-smoke-xyz/", { follow: false });
record("fake_path_404", ghost.status === 404, ghost.status);

const publicPages = [
  "/%d7%a9%d7%99%d7%a8%d7%95%d7%aa%d7%99-%d7%a9%d7%99%d7%95%d7%95%d7%a7-%d7%93%d7%99%d7%92%d7%99%d7%98%d7%9c%d7%99/",
  "/seo/",
  "/google-ads/",
  "/%d7%9b%d7%9c%d7%99-%d7%91%d7%93%d7%99%d7%a7%d7%94/",
  "/%d7%91%d7%93%d7%99%d7%a7%d7%aa-%d7%90%d7%aa%d7%a8/",
  "/%d7%9b%d7%9c%d7%99-%d7%91%d7%93%d7%99%d7%a7%d7%94/%d7%91%d7%93%d7%99%d7%a7%d7%aa-%d7%9e%d7%95%d7%9b%d7%a0%d7%95%d7%aa-%d7%9c%d7%a7%d7%91%d7%9c%d7%aa-%d7%a4%d7%a0%d7%99%d7%95%d7%aa/",
  "/%d7%9b%d7%9c%d7%99-%d7%91%d7%93%d7%99%d7%a7%d7%94/%d7%91%d7%93%d7%99%d7%a7%d7%aa-%d7%aa%d7%92%d7%99-%d7%9e%d7%93%d7%99%d7%93%d7%94/",
  "/%d7%91%d7%93%d7%99%d7%a7%d7%aa-%d7%9e%d7%94%d7%99%d7%a8%d7%95%d7%aa-%d7%90%d7%aa%d7%a8/",
  "/%d7%a9%d7%99%d7%a4%d7%95%d7%a8-%d7%9e%d7%94%d7%99%d7%a8%d7%95%d7%aa-%d7%90%d7%aa%d7%a8-2026-pagespeed/",
  "/contact/",
];
for (const p of publicPages) {
  const r = await headOrGet(p);
  record(`public_${p.slice(0, 24)}`, r.status === 200, r.status);
}

const canonical = homeHe.text.match(/rel="canonical"\s+href="([^"]+)"/i);
record("home_canonical", Boolean(canonical?.[1]?.includes("adwrks.co.il")), canonical?.[1] ?? "missing");
const hreflang = (homeHe.text.match(/hreflang="/gi) ?? []).length;
record("home_hreflang_links", hreflang >= 2, String(hreflang));

const trackingHint = /gtag|googletagmanager|GTM-|google-analytics|AW-|consent|cookie/i.test(homeHe.text);
record(
  "tracking_or_consent_markup",
  trackingHint,
  trackingHint ? "found" : "NOT RUN in HTML-only smoke (GTM may load post-consent)",
);
record(
  "no_obvious_console_throw",
  !/ReferenceError|Unhandled/i.test(homeHe.text),
  "html",
);

const fail = results.filter((r) => !r.ok);
console.log("PROD_SMOKE_SUMMARY", JSON.stringify({ pass: results.length - fail.length, fail: fail.length, results }, null, 2));
if (fail.length) process.exit(1);
console.log("PR74_PROD_POST_RELEASE_SMOKE_OK");