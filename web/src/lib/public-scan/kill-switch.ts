/** When set to "1" / "true", Wave 2 scan POST endpoints return 503 (fail closed). */
export function isPublicWave2ScanDisabled(): boolean {
  const v = process.env.PUBLIC_WAVE2_SCAN_DISABLED?.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}