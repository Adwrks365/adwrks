import { register } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const e2eDir = path.dirname(pathToFileURL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1"));

const stubMap = new Map([
  ["next/server", path.join(e2eDir, "next-server-stub.mjs")],
  ["next/headers", path.join(e2eDir, "next-headers-stub.mjs")],
]);

function stubFor(specifier, parentURL) {
  if (stubMap.has(specifier)) return stubMap.get(specifier);
  const norm = specifier.replace(/\\/g, "/");
  if (norm.endsWith("/lib/admin/supabase-server") || norm.endsWith("/lib/email/send-contact-form-email")) {
    if (norm.includes("send-contact-form-email")) return path.join(e2eDir, "send-contact-email-stub.mjs");
    if (norm.includes("supabase-server")) return path.join(e2eDir, "supabase-crm-stub.mjs");
  }
  if (norm.endsWith("/lib/email/send-report-email")) {
    return path.join(e2eDir, "send-report-email-stub.mjs");
  }
  if (specifier === "@/lib/admin/supabase-server") return path.join(e2eDir, "supabase-crm-stub.mjs");
  if (specifier === "@/lib/email/send-contact-form-email") return path.join(e2eDir, "send-contact-email-stub.mjs");
  if (specifier === "@/lib/email/send-report-email") return path.join(e2eDir, "send-report-email-stub.mjs");
  return null;
}

register("./resolve-leads-e2e.mjs", pathToFileURL("./"));