/** Tag scan HTTP budget (visitor quota 5/50/100 unchanged). */
export const TAG_SCRIPT_SCAN = {
  /** Page HTML + up to this many same-origin script GETs (within WAVE2_SCAN_LIMITS time budget). */
  maxTotalFetches: 17,
  maxScripts: 16,
  maxBytesPerScript: 280_000,
  maxCorpusBytes: 900_000,
  perScriptTimeoutMs: 10_000,
} as const;