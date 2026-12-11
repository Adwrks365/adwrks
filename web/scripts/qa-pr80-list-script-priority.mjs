import { fetchPublicHtml } from "../src/lib/site-check/fetch-page.ts";
import { resolveHttpUrl } from "../src/lib/site-check/parse-page.ts";
import { siteOrigin } from "../src/lib/site-check/url-canonical.ts";

function scriptFetchPriority(url, order) {
  if (/googletagmanager|gtag|google-analytics|googleads|AW-|G-[A-Z0-9]/i.test(url)) return 250 + order;
  if (/\/_next\/static\/.*\/chunks\//i.test(url)) return 180 - order;
  if (/turbopack|webpack-runtime|polyfills|framework/i.test(url)) return -20 + order;
  return 100 - order;
}

const fetched = await fetchPublicHtml("https://adwrks.co.il/");
const origin = siteOrigin(fetched.url);
const candidates = [];
let order = 0;
for (const m of fetched.html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)) {
  const resolved = resolveHttpUrl(m[1], fetched.url);
  if (!resolved?.startsWith(origin) || !/\.m?js(\?|$)/i.test(resolved)) continue;
  candidates.push({ url: resolved, order, pri: scriptFetchPriority(resolved, order) });
  order++;
}
candidates.sort((a, b) => b.pri - a.pri);
for (const c of candidates.slice(0, 12)) {
  console.log(c.pri, c.url.split("/").pop());
}