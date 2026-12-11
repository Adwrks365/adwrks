/** Normalize Israeli/local numbers for wa.me (digits only, no +). */
export function normalizePhoneForWaMe(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("972") && digits.length >= 11) return digits;
  if (digits.startsWith("0") && digits.length >= 9) return `972${digits.slice(1)}`;
  if (digits.length >= 9 && digits.length <= 15) return digits;
  return null;
}

export function buildWaMeUrl(phoneDigits: string, message: string): string {
  const text = encodeURIComponent(message);
  return `https://wa.me/${phoneDigits}?text=${text}`;
}

export function defaultAuditWhatsAppMessage(shareUrl: string): string {
  return `שלום, מצורף קישור לדוח הבדיקה המקצועית שביצענו עבור האתר שלכם.

בדוח תוכלו לראות את הממצאים וההמלצות שלנו לשיפור האתר והפעילות הדיגיטלית.

${shareUrl}

בברכה,
צוות ADWRKS 365`;
}