const EMAIL_IN_TEXT_RE = /[a-z0-9._%+~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+/gi;

const BLOCKED_LOCAL = new Set([
  "noreply",
  "no-reply",
  "donotreply",
  "do-not-reply",
  "mailer-daemon",
  "example",
  "test",
  "user",
  "email",
  "your",
  "name",
]);

const BLOCKED_DOMAINS = [
  "example.com",
  "example.org",
  "test.com",
  "sentry.io",
  "wixpress.com",
  "schema.org",
  "w3.org",
  "localhost",
  "domain.com",
  "yoursite.com",
];

function normalizeEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase().replace(/^mailto:/i, "").split("?")[0] ?? "";
  if (!email || email.length > 254) return null;
  const at = email.lastIndexOf("@");
  if (at <= 0 || at >= email.length - 3) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1);
  if (!/^[a-z0-9._%+~-]+$/.test(local)) return null;
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(domain)) {
    return null;
  }
  const domainParts = domain.split(".");
  const tld = domainParts[domainParts.length - 1] ?? "";
  if (tld.length < 2) return null;
  if (BLOCKED_LOCAL.has(local)) return null;
  if (BLOCKED_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) return null;
  if (/\.(png|jpe?g|gif|webp|svg|woff2?|js|css)$/i.test(domain)) return null;
  return email;
}

export function isPlausibleContactEmail(raw: string): boolean {
  return normalizeEmail(raw) !== null;
}

function addEmail(set: Set<string>, raw: string) {
  const n = normalizeEmail(raw);
  if (n) set.add(n);
}

/** mailto: in anchor tags (not stripped scripts). */
export function extractMailtoFromHtml(html: string): string[] {
  const found = new Set<string>();
  const re = /\bhref\s*=\s*(?:"mailto:([^"?#]+)"|'mailto:([^'?#]+)'|mailto:([^\s"'<>]+))/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    addEmail(found, (m[1] ?? m[2] ?? m[3] ?? "").trim());
  }
  return [...found];
}

/** Public contact email from JSON-LD only (not arbitrary JS bundles). */
export function extractEmailsFromJsonLd(html: string): string[] {
  const found = new Set<string>();
  const blocks = html.matchAll(/<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const block of blocks) {
    const raw = (block[1] ?? "").trim();
    if (!raw) continue;
    try {
      walkJsonLdForEmail(JSON.parse(raw), found);
    } catch {
      /* ignore malformed */
    }
  }
  return [...found];
}

function walkJsonLdForEmail(node: unknown, found: Set<string>): void {
  if (node == null) return;
  if (typeof node === "string") {
    if (node.includes("@")) addEmail(found, node);
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) walkJsonLdForEmail(item, found);
    return;
  }
  if (typeof node !== "object") return;
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (key.toLowerCase() === "email" && typeof value === "string") {
      addEmail(found, value);
    } else {
      walkJsonLdForEmail(value, found);
    }
  }
}

export function extractEmailsFromVisibleText(text: string): string[] {
  const found = new Set<string>();
  for (const match of text.matchAll(EMAIL_IN_TEXT_RE)) {
    addEmail(found, match[0]);
  }
  return [...found];
}

export type ContactEmailSignals = {
  contactEmails: string[];
  hasMailtoLink: boolean;
};

/** Contact emails for lead scoring — excludes emails trapped only in non-LD+JSON script bodies. */
export function contactEmailSignalsFromHtml(html: string, visibleText: string): ContactEmailSignals {
  const emails = new Set<string>();
  for (const e of extractMailtoFromHtml(html)) emails.add(e);
  for (const e of extractEmailsFromJsonLd(html)) emails.add(e);
  for (const e of extractEmailsFromVisibleText(visibleText)) emails.add(e);
  const mailto = extractMailtoFromHtml(html);
  return {
    contactEmails: [...emails],
    hasMailtoLink: mailto.length > 0,
  };
}