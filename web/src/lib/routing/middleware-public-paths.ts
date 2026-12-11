/** Pathnames that must reach App Router but are not in the static routable-path index. */

export function isProfessionalAuditPublicReportPath(pathname: string): boolean {
  const p = pathname.endsWith("/") && pathname.length > 1 ? pathname : `${pathname}/`;
  return p === "/report/audit/" || p.startsWith("/report/audit/");
}