import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { createAdminServiceClient } from "@/lib/admin/supabase-server";
import { getAgencyDataLane } from "@/lib/admin/agency-lane";
import { randomUUID } from "node:crypto";
import { generateReportShareToken, hashReportShareToken } from "./share-token";

function hashHex(token: string): string {
  return hashReportShareToken(token).toString("hex");
}

export type ShareRecord = {
  shareId: string;
  checkId: string;
  dataLane: "prod" | "preview";
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
};

type MockRow = ShareRecord & { tokenHashHex: string };

import { isQaPublicReportFixtureToken } from "./qa-fixture-report";
import { professionalAuditShareStoreMode } from "./share-store-mode";

export { professionalAuditShareStoreMode } from "./share-store-mode";

function mockFilePath() {
  const dir = process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR!.trim();
  return path.join(dir, "shares.json");
}

async function readMockDb(): Promise<MockRow[]> {
  const file = mockFilePath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as MockRow[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeMockDb(rows: MockRow[]) {
  const dir = process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR!.trim();
  await mkdir(dir, { recursive: true });
  await writeFile(mockFilePath(), JSON.stringify(rows, null, 2), "utf8");
}

export async function createProfessionalAuditShare(input: {
  checkId: string;
  dataLane: "prod" | "preview";
  ttlDays?: number;
  createdBy?: string;
}): Promise<{ ok: true; token: string; share: ShareRecord } | { ok: false; code: string }> {
  const mode = professionalAuditShareStoreMode();
  const token = generateReportShareToken();
  const ttl = Math.min(90, Math.max(1, input.ttlDays ?? 30));
  const expiresAt = new Date(Date.now() + ttl * 86_400_000).toISOString();
  const shareId = randomUUID();
  const record: ShareRecord = {
    shareId,
    checkId: input.checkId,
    dataLane: input.dataLane,
    expiresAt,
    revokedAt: null,
    createdAt: new Date().toISOString(),
  };

  if (mode === "file-mock") {
    const rows = await readMockDb();
    rows.push({ ...record, tokenHashHex: hashHex(token) });
    await writeMockDb(rows);
    return { ok: true, token, share: record };
  }

  if (mode === "sql") {
    try {
      const supabase = createAdminServiceClient();
      const { error } = await supabase.from("professional_audit_report_share").insert({
        share_id: shareId,
        check_id: input.checkId,
        data_lane: input.dataLane,
        token_hash: hashHex(token),
        expires_at: expiresAt,
        created_by: input.createdBy ?? null,
      });
      if (error) {
        console.error("professional_audit_share_insert", { code: error.code });
        return { ok: false, code: "db_error" };
      }
      return { ok: true, token, share: record };
    } catch {
      return { ok: false, code: "db_unconfigured" };
    }
  }

  return { ok: false, code: "share_store_disabled" };
}

export async function listProfessionalAuditShares(
  checkId: string,
  dataLane: "prod" | "preview",
): Promise<ShareRecord[]> {
  const mode = professionalAuditShareStoreMode();

  if (mode === "file-mock") {
    const rows = await readMockDb();
    return rows
      .filter((r) => r.checkId === checkId && r.dataLane === dataLane)
      .map(({ tokenHashHex: _t, ...rest }) => rest)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  if (mode === "sql") {
    const supabase = createAdminServiceClient();
    const { data } = await supabase
      .from("professional_audit_report_share")
      .select("share_id, check_id, data_lane, created_at, expires_at, revoked_at")
      .eq("check_id", checkId)
      .eq("data_lane", dataLane)
      .order("created_at", { ascending: false })
      .limit(20);
    return (data ?? []).map((r) => ({
      shareId: String(r.share_id),
      checkId: String(r.check_id),
      dataLane: r.data_lane as "prod" | "preview",
      createdAt: String(r.created_at),
      expiresAt: String(r.expires_at),
      revokedAt: r.revoked_at ? String(r.revoked_at) : null,
    }));
  }

  return [];
}

export async function revokeProfessionalAuditShare(shareId: string, checkId: string): Promise<boolean> {
  const mode = professionalAuditShareStoreMode();
  const lane = getAgencyDataLane();

  if (mode === "file-mock") {
    const rows = await readMockDb();
    let touched = false;
    const next = rows.map((r) => {
      if (r.shareId === shareId && r.checkId === checkId && r.dataLane === lane) {
        touched = true;
        return { ...r, revokedAt: new Date().toISOString() };
      }
      return r;
    });
    if (touched) await writeMockDb(next);
    return touched;
  }

  if (mode === "sql") {
    const supabase = createAdminServiceClient();
    const { error } = await supabase
      .from("professional_audit_report_share")
      .update({ revoked_at: new Date().toISOString() })
      .eq("share_id", shareId)
      .eq("check_id", checkId)
      .eq("data_lane", lane)
      .is("revoked_at", null);
    return !error;
  }

  return false;
}

export async function resolveProfessionalAuditShareToken(
  token: string,
): Promise<{ checkId: string; dataLane: "prod" | "preview" } | null> {
  if (isQaPublicReportFixtureToken(token)) {
    return { checkId: "qa-visual-fixture-check", dataLane: "preview" };
  }

  const mode = professionalAuditShareStoreMode();
  const hex = hashHex(token);
  const now = Date.now();

  if (mode === "file-mock") {
    const rows = await readMockDb();
    const row = rows.find((r) => r.tokenHashHex === hex);
    if (!row || row.revokedAt) return null;
    if (Date.parse(row.expiresAt) <= now) return null;
    return { checkId: row.checkId, dataLane: row.dataLane };
  }

  if (mode === "sql") {
    const supabase = createAdminServiceClient();
    const { data, error } = await supabase.rpc("professional_audit_resolve_share", {
      p_token_hash: hex,
    });
    if (error || !data?.ok) return null;
    const lane = data.data_lane as string;
    if (lane !== "prod" && lane !== "preview") return null;
    await supabase.rpc("professional_audit_touch_share", { p_token_hash: hex });
    return { checkId: String(data.check_id), dataLane: lane };
  }

  return null;
}