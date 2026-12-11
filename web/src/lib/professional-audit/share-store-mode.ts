/** Server / API routes only — not available in Client Components (no NEXT_PUBLIC_ prefix). */
export function professionalAuditShareStoreMode(): "sql" | "file-mock" | "disabled" {
  if (process.env.PROFESSIONAL_AUDIT_REPORT_SHARE_SQL?.trim() === "1") return "sql";
  if (process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR?.trim()) return "file-mock";
  return "disabled";
}