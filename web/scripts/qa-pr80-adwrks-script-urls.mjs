import { fetchPublicHtml } from "../src/lib/site-check/fetch-page.ts";
import { resolveHttpUrl } from "../src/lib/site-check/parse-page.ts";
import { siteOrigin } from "../src/lib/site-check/url-canonical.ts";
import { fetchPublicSameOriginBytes } from "../src/lib/site-check/fetch-page.ts";

const url = "https://adwrks.co.il/";
const fetched = await fetchPublicHtml(url);
const origin = siteOrigin(fetched.url);
const srcs = [...fetched.html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => m[1]);
let hits = 0;
for (const src of srcs.slice(0, 30)) {
  const resolved = resolveHttpUrl(src, fetched.url);
  if (!resolved?.startsWith(origin)) continue;
  const res = await fetchPublicSameOriginBytes(resolved, { allowedOrigin: origin, maxBytes: 800_000, timeoutMs: 8000 });
  if (!res.ok) continue;
  if (res.body.includes("G-T4TE22LLC1") || res.body.includes("AW-11221673873")) {
    console.log("HIT", resolved);
    hits++;
  }
}
console.log("total scripts in html", srcs.length, "hits", hits);