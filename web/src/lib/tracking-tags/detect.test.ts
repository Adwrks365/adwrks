import assert from "node:assert/strict";
import test from "node:test";
import { analyzeTrackingTagsHtml } from "./detect";

const GA4_HTML = `<html><head>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ABC123XY"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('js', new Date()); gtag('config', 'G-ABC123XY');</script>
</head><body></body></html>`;

const GTM_ONLY = `<html><head>
<script src="https://www.googletagmanager.com/gtm.js?id=GTM-XXXX"></script>
</head><body></body></html>`;

const META = `<html><head><script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '1234567890');</script></head></html>`;

test("detects GA4 directly", () => {
  const r = analyzeTrackingTagsHtml(GA4_HTML);
  const ga4 = r.find((s) => s.id === "ga4");
  assert.equal(ga4?.status, "detected");
  assert.equal(ga4?.publicId, "G-ABC123XY");
});

test("GTM detected without marking GA4 as detected", () => {
  const r = analyzeTrackingTagsHtml(GTM_ONLY);
  assert.equal(r.find((s) => s.id === "gtm")?.status, "detected");
  assert.notEqual(r.find((s) => s.id === "ga4")?.status, "detected");
});

test("detects Meta pixel", () => {
  const r = analyzeTrackingTagsHtml(META);
  assert.equal(r.find((s) => s.id === "meta_pixel")?.status, "detected");
});

test("empty html yields not_found for GA4", () => {
  const r = analyzeTrackingTagsHtml("<html></html>");
  assert.equal(r.find((s) => s.id === "ga4")?.status, "not_found");
});

test("GA4 id in JS bundle only is partial, not detected", () => {
  const html = "<html><head></head><body><script src=/app.js></script></body></html>";
  const corpus = "gtag('config','G-BUNDLE1234'); AW-99999999999";
  const r = analyzeTrackingTagsHtml(html, corpus);
  assert.equal(r.find((s) => s.id === "ga4")?.status, "partial");
  assert.equal(r.find((s) => s.id === "ga4")?.publicId, "G-BUNDLE1234");
  assert.equal(r.find((s) => s.id === "google_ads")?.status, "partial");
});