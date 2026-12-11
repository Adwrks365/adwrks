import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  createProfessionalAuditShare,
  listProfessionalAuditShares,
  resolveProfessionalAuditShareToken,
  revokeProfessionalAuditShare,
} from "./share-store";

test("file-mock share create resolve revoke", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "pa-share-"));
  process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR = dir;
  process.env.AGENCY_DATA_LANE = "preview";
  delete process.env.PROFESSIONAL_AUDIT_REPORT_SHARE_SQL;

  const created = await createProfessionalAuditShare({
    checkId: "00000000-0000-4000-8000-000000000001",
    dataLane: "preview",
    ttlDays: 1,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const resolved = await resolveProfessionalAuditShareToken(created.token);
  assert.ok(resolved);
  assert.equal(resolved?.checkId, "00000000-0000-4000-8000-000000000001");

  const revoked = await revokeProfessionalAuditShare(created.share.shareId, created.share.checkId);
  assert.equal(revoked, true);

  const after = await resolveProfessionalAuditShareToken(created.token);
  assert.equal(after, null);

  const listed = await listProfessionalAuditShares("00000000-0000-4000-8000-000000000001", "preview");
  assert.equal(listed.length, 1);
  assert.ok(listed[0].revokedAt);

  await rm(dir, { recursive: true, force: true });
  delete process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR;
});