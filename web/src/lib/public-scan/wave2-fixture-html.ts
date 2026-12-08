export const WAVE2_FIXTURE_SLUGS = [
  "ga4-only",
  "gtm-only",
  "meta-only",
  "no-tags",
  "consent-blocking",
  "invalid-tags",
  "fake-measurement-id",
  "gtm-partial-datalayer",
  "lead-landing",
  "lead-store",
  "lead-whatsapp-only",
  "lead-no-contact",
  "lead-form-only",
  "partial-multi",
] as const;

export type Wave2FixtureSlug = (typeof WAVE2_FIXTURE_SLUGS)[number];

const headGa4 = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-TEST1234"></script>
<script>gtag('config','G-TEST1234');</script>`;
const headGtm = `<script src="https://www.googletagmanager.com/gtm.js?id=GTM-TEST99"></script><noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TEST99"></iframe></noscript>`;
const headMeta = `<script>fbq('init','9998887770');</script>`;
const consentCmp = `<script src="https://cdn.cookielaw.org/scripttemplates/otSDKStub.js"></script><script>window.OnetrustActiveGroups=',C0001,';</script>`;
const invalidTags = `<script>gtag('broken'; var _broken = <<;</script>`;
const fakeId = `<script>var measurement_id = 'NOT-A-REAL-TAG-123'; dataLayer = [];</script>`;
const gtmPartial = `<script>window.dataLayer = window.dataLayer || [];</script>`;
const form = `<form action="/thanks"><label>שם<input name="n" type="text" /></label><button type="submit">שלח</button></form>`;
const contact = `<a href="tel:0501234567">חייגו</a><a href="https://wa.me/972501234567">וואטסאפ</a>`;
const store = `<a href="/product">מוצר</a><button type="button">הוסף לסל</button><a href="/checkout/">לתשלום</a>`;
const whatsappOnly = `<a href="https://wa.me/972509998877">צ'אט</a>`;

export function wave2FixtureHtml(slug: Wave2FixtureSlug): string | null {
  let extra = "";
  switch (slug) {
    case "ga4-only":
      extra = headGa4;
      break;
    case "gtm-only":
      extra = headGtm;
      break;
    case "meta-only":
      extra = headMeta;
      break;
    case "no-tags":
      extra = "<p>אין תגים</p>";
      break;
    case "consent-blocking":
      extra = `${consentCmp}<p>תגים נטענים רק אחרי הסכמה — לא בבדיקה</p>`;
      break;
    case "invalid-tags":
      extra = invalidTags;
      break;
    case "fake-measurement-id":
      extra = fakeId;
      break;
    case "gtm-partial-datalayer":
      extra = gtmPartial;
      break;
    case "lead-landing":
      extra = `${form}${contact}`;
      break;
    case "lead-store":
      extra = store;
      break;
    case "lead-whatsapp-only":
      extra = "";
      break;
    case "lead-no-contact":
      extra = "<p>אין פרטי קשר בדף זה</p>";
      break;
    case "lead-form-only":
      extra = form;
      break;
    case "partial-multi":
      extra = `${headMeta}${gtmPartial}`;
      break;
    default:
      return null;
  }

  let bodyExtra = "";
  if (slug === "lead-landing" || slug === "lead-form-only") bodyExtra = form;
  if (slug === "lead-whatsapp-only") bodyExtra = whatsappOnly;
  return `<!DOCTYPE html><html lang="he"><head><meta charset="utf-8" /><title>Wave2 ${slug}</title>${extra}</head>
<body><main><h1>Wave2 fixture ${slug}</h1>${bodyExtra}</main></body></html>`;
}

export function isWave2FixtureSlug(value: string): value is Wave2FixtureSlug {
  return (WAVE2_FIXTURE_SLUGS as readonly string[]).includes(value);
}