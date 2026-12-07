/** Faithful HTML fixtures for visibility/profile regression (no hand-built BusinessProfile). */

export const SOV_SPA_HOME_HTML = `<!DOCTYPE html><html lang="he"><head>
<title>עיסוי ראש יפני ברמת גן | S.O.V Beauty Spa</title>
<meta property="og:site_name" content="S.O.V Beauty Spa" />
<script type="application/ld+json">{"@context":"https://schema.org","@type":"BeautySalon","name":"S.O.V Beauty Spa","address":{"@type":"PostalAddress","addressLocality":"רמת גן","addressCountry":"IL"},"makesOffer":[{"@type":"Offer","itemOffered":{"@type":"Service","name":"עיסוי ראש יפני"}},{"@type":"Offer","itemOffered":{"@type":"Service","name":"עיסוי ראש עם מים"}},{"@type":"Offer","itemOffered":{"@type":"Service","name":"ספא ראש יפני"}},{"@type":"Offer","itemOffered":{"@type":"Service","name":"טיפולי פנים"}}]}</script>
</head><body>
<header><img src="/logo.png" alt="S.O.V Beauty Spa logo" /></header>
<h1>עיסוי ראש יפני ברמת גן</h1>
<footer>© S.O.V Beauty Spa 2024 · רמת גן, ז'בוטינסקי</footer>
</body></html>`;

export const SOV_SPA_FACE_HTML = `<!DOCTYPE html><html lang="he"><head><title>טיפולי פנים | S.O.V Beauty Spa</title></head><body><h1>טיפולי פנים ברמת גן</h1></body></html>`;

export const EXPRESS_HOME_HTML = `<!DOCTYPE html><html lang="he"><head>
<title>הובלות בירושלים – אקספרס הובלות לדירות</title>
<meta property="og:site_name" content="אקספרס הובלות" />
<script type="application/ld+json">{"@type":"MovingCompany","name":"אקספרס הובלות","address":{"addressLocality":"ירושלים","addressCountry":"IL"},"areaServed":"ירושלים והסביבה","makesOffer":[{"@type":"Offer","itemOffered":{"@type":"Service","name":"הובלת דירה"}},{"@type":"Offer","itemOffered":{"@type":"Service","name":"הובלות משרדים"}}]}</script>
</head><body><h1>הובלות בירושלים מקצועיות</h1><p>הובלות דירה והובלות קטנות בירושלים</p><nav><a href="/אודות/">אודות</a><a href="/הובלת-דירה/">הובלת דירות</a></nav></body></html>`;

export const EXPRESS_SMALL_HTML = `<!DOCTYPE html><html lang="he"><head><title>הובלות קטנות בירושלים | אקספרס הובלות</title></head><body><h1>הובלות קטנות בירושלים</h1></body></html>`;

export const ADWRKS_HOME_HTML = `<!DOCTYPE html><html lang="he"><head>
<title>סוכנות שיווק דיגיטלי | Adwrks 365</title>
<meta property="og:site_name" content="Adwrks 365" />
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Adwrks 365","areaServed":"Israel"}</script>
</head><body><h1>סוכנות שיווק דיגיטלי</h1><p>קידום אתרים ושיווק בגוגל בפריסה ארצית לעסקים בישראל</p></body></html>`;

export const ADWRKS_JERUSALEM_SEO_HTML = `<!DOCTYPE html><html lang="he"><head><title>קידום אתרים בירושלים | Adwrks 365</title></head><body><h1>קידום אתרים בירושלים</h1><p>שירותי פרסום ו-SEO לעסקים בירושלים</p></body></html>`;

export const ADWRKS_HAIFA_SEO_HTML = `<!DOCTYPE html><html lang="he"><head><title>קידום אתרים בחיפה | Adwrks</title></head><body><h1>קידום אתרים בחיפה</h1></body></html>`;

export const STORE_HOME_HTML = `<!DOCTYPE html><html lang="he"><head>
<title>חנות אוזניות | Shop Demo</title>
<script type="application/ld+json">{"@type":"OnlineStore","name":"Shop Demo"}</script>
</head><body><h1>אוזניות אלחוטיות</h1><footer>תל אביב · משלוחים לכל הארץ</footer><nav><a href="/products/speakers">רמקולים</a></nav></body></html>`;

export const CLINIC_HOME_HTML = `<!DOCTYPE html><html lang="he"><head>
<title>מרפאת שיניים חיפה</title>
<script type="application/ld+json">{"@type":"Dentist","name":"מרפאת שיניים דוגמה","address":{"addressLocality":"חיפה"}}</script>
</head><body><h1>הלבנת שיניים בחיפה</h1><h1>יישור שיניים</h1></body></html>`;

export const SAAS_HOME_HTML = `<!DOCTYPE html lang="en"><head>
<title>Demo SaaS – CRM software</title>
<meta property="og:site_name" content="Demo SaaS" />
<script type="application/ld+json">{"@type":"SoftwareApplication","name":"Demo SaaS","applicationCategory":"BusinessApplication"}</script>
</head><body><h1>CRM and project management platform</h1><footer>Haifa office · nationwide customers</footer></body></html>`;

export type RegressionSiteFixture = {
  id: string;
  domain: string;
  locale: "he" | "en";
  siteKind: "service" | "store";
  pages: { path: string; html: string; role: "home" | "inner"; label: string; service?: boolean }[];
};

export const REGRESSION_SITE_FIXTURES: RegressionSiteFixture[] = [
  {
    id: "sov-spa",
    domain: "sov-spa.co.il",
    locale: "he",
    siteKind: "service",
    pages: [
      { path: "/", html: SOV_SPA_HOME_HTML, role: "home", label: "בית" },
      { path: "/facial/", html: SOV_SPA_FACE_HTML, role: "inner", label: "טיפולי פנים", service: true },
    ],
  },
  {
    id: "express-hovalot",
    domain: "express-hovalot.co.il",
    locale: "he",
    siteKind: "service",
    pages: [
      { path: "/", html: EXPRESS_HOME_HTML, role: "home", label: "בית" },
      { path: "/small/", html: EXPRESS_SMALL_HTML, role: "inner", label: "הובלות קטנות", service: true },
    ],
  },
  {
    id: "adwrks",
    domain: "adwrks.co.il",
    locale: "he",
    siteKind: "service",
    pages: [
      { path: "/", html: ADWRKS_HOME_HTML, role: "home", label: "בית" },
      {
        path: "/seo-jerusalem/",
        html: ADWRKS_JERUSALEM_SEO_HTML,
        role: "inner",
        label: "קידום אתרים בירושלים",
        service: true,
      },
      { path: "/seo-haifa/", html: ADWRKS_HAIFA_SEO_HTML, role: "inner", label: "קידום בחיפה", service: true },
    ],
  },
  {
    id: "store",
    domain: "demo-store.co.il",
    locale: "he",
    siteKind: "store",
    pages: [{ path: "/", html: STORE_HOME_HTML, role: "home", label: "חנות" }],
  },
  {
    id: "local-clinic",
    domain: "demo-dentist.co.il",
    locale: "he",
    siteKind: "service",
    pages: [{ path: "/", html: CLINIC_HOME_HTML, role: "home", label: "מרפאה" }],
  },
  {
    id: "saas",
    domain: "demo-saas.io",
    locale: "en",
    siteKind: "service",
    pages: [{ path: "/", html: SAAS_HOME_HTML, role: "home", label: "Home" }],
  },
];