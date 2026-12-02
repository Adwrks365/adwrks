/**
 * Sample public (non-location) pages for internal rollout language in HTML.
 */
const BASE = process.env.QA_BASE_URL ?? "http://localhost:3010";
const PATHS = [
  "/",
  "/שירותי-שיווק-דיגיטלי/",
  "/seo/",
  "/google-ads/",
  "/website-building/",
  "/en/",
  "/en/digital-marketing-services/",
  "/en/seo/",
];

const BANNED = [
  /בלי לשכפל/i,
  /תמיכה עתידית/i,
  /כפילות תוכן/i,
  /without duplicat/i,
  /keyword cannibal/i,
  /unpublished URL/i,
  /without creating pages/i,
];

const failures = [];
for (const path of PATHS) {
  const url = `${BASE}${encodeURI(path)}`;
  const res = await fetch(url);
  const html = await res.text();
  if (res.status !== 200) failures.push({ path, issue: `status ${res.status}` });
  for (const re of BANNED) {
    if (re.test(html)) failures.push({ path, pattern: re.source });
  }
}
console.log(JSON.stringify({ checked: PATHS.length, failures }, null, 2));
process.exit(failures.length ? 1 : 0);