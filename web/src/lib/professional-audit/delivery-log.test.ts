import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import {
  appendDeliveryEvent,
  emailIdempotencySeen,
  listDeliveryEvents,
} from "./delivery-log";
import { buildProfessionalAuditEmail } from "./send-professional-audit-email";

test("delivery log and email idempotency in mock mode", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "pa-del-"));
  process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR = dir;
  delete process.env.PROFESSIONAL_AUDIT_REPORT_SHARE_SQL;
  process.env.AGENCY_DATA_LANE = "preview";

  const checkId = "00000000-0000-4000-8000-000000000099";
  await appendDeliveryEvent({
    checkId,
    dataLane: "preview",
    kind: "email_mock",
    meta: { idempotencyKey: "idem-1", to: "a@b.c" },
  });
  assert.equal(await emailIdempotencySeen("idem-1"), true);
  const rows = await listDeliveryEvents(checkId, "preview");
  assert.equal(rows.length, 1);

  const built = buildProfessionalAuditEmail({
    businessName: "בדיקה",
    websiteUrl: "https://example.test",
    shareUrl: "https://example.test/report/audit/token/",
    checkedAt: "2026-01-01T00:00:00.000Z",
    subjectOverride: "נושא מותאם",
    bodyTextOverride: "טקסט מותאם",
  });
  assert.equal(built.subject, "נושא מותאם");
  assert.match(built.text, /טקסט מותאם/);

  await rm(dir, { recursive: true, force: true });
  delete process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR;
});