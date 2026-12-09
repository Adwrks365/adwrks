import { fetchPublicHtml } from "../src/lib/site-check/fetch-page.ts";
import { parsePageHtml } from "../src/lib/site-check/parse-page.ts";

const r = await fetchPublicHtml("https://adwrks.co.il/");
const html = r.html;
console.log("mailto in raw html", (html.match(/mailto:/gi) || []).length);
console.log("info@ in raw html", html.includes("info@adwrks.co.il"));
const idx = html.indexOf("info@");
if (idx >= 0) console.log("context", html.slice(Math.max(0, idx - 120), idx + 80).replace(/\s+/g, " "));
const p = parsePageHtml(html, r.url);
console.log("parsed links count", p.links.length);
console.log("JSON.stringify has @", /@/.test(JSON.stringify(p)));