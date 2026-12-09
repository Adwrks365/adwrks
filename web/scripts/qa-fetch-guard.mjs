/**
 * Detect Vercel Deployment Protection / SSO wall (false positives in HTML QA).
 */
export async function detectVercelDeploymentProtection(baseUrl) {
  const base = baseUrl.replace(/\/$/, "");
  const res = await fetch(`${base}/`, { redirect: "follow" });
  const html = await res.text();
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "";
  if (/Login\s*[–-]\s*Vercel/i.test(title) || /Authentication Required/i.test(html)) {
    return { blocked: true, reason: "vercel_deployment_protection", title };
  }
  return { blocked: false, title: title.slice(0, 80) };
}

export async function assertQaBaseReachable(baseUrl) {
  const probe = await detectVercelDeploymentProtection(baseUrl);
  if (probe.blocked) {
    console.error("QA_BLOCKED_VERCEL_DEPLOYMENT_PROTECTION", probe);
    console.error("Use local prod server: QA_BASE_URL=http://127.0.0.1:3458");
    process.exit(3);
  }
}