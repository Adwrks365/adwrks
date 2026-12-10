import { pathToFileURL } from "node:url";
import path from "node:path";
import { fileURLToPath } from "node:url";

const e2eDir = path.dirname(fileURLToPath(import.meta.url));

const stubs = {
  "next/server": path.join(e2eDir, "next-server-stub.mjs"),
  "next/headers": path.join(e2eDir, "next-headers-stub.mjs"),
  "@/lib/admin/supabase-server": path.join(e2eDir, "supabase-crm-stub.mjs"),
  "@/lib/email/send-contact-form-email": path.join(e2eDir, "send-contact-email-stub.mjs"),
  "@/lib/email/send-report-email": path.join(e2eDir, "send-report-email-stub.mjs"),
};

function matchStub(specifier) {
  if (stubs[specifier]) return stubs[specifier];
  const norm = specifier.replace(/\\/g, "/");
  if (norm.endsWith("/send-contact-form-email") || norm.includes("lib/email/send-contact-form-email")) {
    return stubs["@/lib/email/send-contact-form-email"];
  }
  if (norm.endsWith("/send-report-email") || norm.includes("lib/email/send-report-email")) {
    return stubs["@/lib/email/send-report-email"];
  }
  if (norm.endsWith("/supabase-server") || norm.includes("lib/admin/supabase-server")) {
    return stubs["@/lib/admin/supabase-server"];
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  const hit = matchStub(specifier);
  if (hit) {
    return { url: pathToFileURL(hit).href, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}