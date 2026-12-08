/** Internal HTML fixtures for Wave 2 QA (served under /site-check-sample/wave2/*). */
export function wave2FixtureHtml(
  slug: "ga4-only" | "gtm-only" | "meta-only" | "lead-landing" | "lead-store" | "no-tags",
): string {
  const headGa4 = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-TEST1234"></script>
<script>gtag('config','G-TEST1234');</script>`;
  const headGtm = `<script src="https://www.googletagmanager.com/gtm.js?id=GTM-TEST99"></script>`;
  const headMeta = `<script>fbq('init','9998887770');</script>`;
  const form = `<form action="/thanks"><label>שם<input name="n" /></label><button type="submit">שלח</button></form>`;
  const contact = `<a href="tel:0501234567">חייגו</a><a href="https://wa.me/972501234567">וואטסאפ</a>`;
  const store = `<a href="/product">מוצר</a><button>הוסף לסל</button>`;

  let extra = "";
  if (slug === "ga4-only") extra = headGa4;
  if (slug === "gtm-only") extra = headGtm;
  if (slug === "meta-only") extra = headMeta;
  if (slug === "lead-landing") extra = `${form}${contact}`;
  if (slug === "lead-store") extra = store;
  if (slug === "no-tags") extra = "<p>אין תגים</p>";

  return `<!DOCTYPE html><html lang="he"><head><meta charset="utf-8" /><title>Wave2 ${slug}</title>${extra}</head>
<body><main><h1>Wave2 fixture ${slug}</h1>${slug === "lead-landing" ? form : ""}</main></body></html>`;
}