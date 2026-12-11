import { createHash, randomBytes } from "node:crypto";

/** High-entropy URL-safe token (never log raw value). */
export function generateReportShareToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashReportShareToken(token: string): Buffer {
  const trimmed = token.trim();
  if (trimmed.length < 16) throw new Error("invalid_token");
  return createHash("sha256").update(trimmed, "utf8").digest();
}

export function tokenHashToDbParam(hash: Buffer): string {
  return `\\x${hash.toString("hex")}`;
}