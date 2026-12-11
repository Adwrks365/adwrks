import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createAdminServiceClient } from "@/lib/admin/supabase-server";
import { professionalAuditShareStoreMode } from "./share-store-mode";

export type DeliveryEventKind =
  | "share_created"
  | "share_revoked"
  | "email_preview"
  | "email_mock"
  | "email_sent";

export type DeliveryEvent = {
  deliveryId: string;
  checkId: string;
  dataLane: "prod" | "preview";
  kind: DeliveryEventKind;
  createdAt: string;
  meta: Record<string, unknown>;
};

function mockDeliveriesPath() {
  const dir = process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR!.trim();
  return path.join(dir, "deliveries.json");
}

async function readMockDeliveries(): Promise<DeliveryEvent[]> {
  try {
    const raw = await readFile(mockDeliveriesPath(), "utf8");
    const parsed = JSON.parse(raw) as DeliveryEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeMockDeliveries(rows: DeliveryEvent[]) {
  const dir = process.env.PROFESSIONAL_AUDIT_SHARE_MOCK_DIR!.trim();
  await mkdir(dir, { recursive: true });
  await writeFile(mockDeliveriesPath(), JSON.stringify(rows, null, 2), "utf8");
}

export async function appendDeliveryEvent(
  event: Omit<DeliveryEvent, "deliveryId" | "createdAt"> & { deliveryId?: string; createdAt?: string },
): Promise<DeliveryEvent> {
  const row: DeliveryEvent = {
    deliveryId: event.deliveryId ?? randomUUID(),
    createdAt: event.createdAt ?? new Date().toISOString(),
    checkId: event.checkId,
    dataLane: event.dataLane,
    kind: event.kind,
    meta: event.meta ?? {},
  };

  const mode = professionalAuditShareStoreMode();
  if (mode === "file-mock") {
    const rows = await readMockDeliveries();
    rows.push(row);
    await writeMockDeliveries(rows);
    return row;
  }

  if (mode === "sql") {
    try {
      const supabase = createAdminServiceClient();
      const { error } = await supabase.from("professional_audit_report_delivery").insert({
        delivery_id: row.deliveryId,
        check_id: row.checkId,
        data_lane: row.dataLane,
        kind: row.kind,
        meta: row.meta,
        created_at: row.createdAt,
      });
      if (error) console.error("professional_audit_delivery_insert", { code: error.code });
    } catch {
      /* optional until SQL applied */
    }
  }

  return row;
}

export async function listDeliveryEvents(
  checkId: string,
  dataLane: "prod" | "preview",
): Promise<DeliveryEvent[]> {
  const mode = professionalAuditShareStoreMode();
  if (mode === "file-mock") {
    const rows = await readMockDeliveries();
    return rows
      .filter((r) => r.checkId === checkId && r.dataLane === dataLane)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  if (mode === "sql") {
    try {
      const supabase = createAdminServiceClient();
      const { data } = await supabase
        .from("professional_audit_report_delivery")
        .select("delivery_id, check_id, data_lane, kind, meta, created_at")
        .eq("check_id", checkId)
        .eq("data_lane", dataLane)
        .order("created_at", { ascending: false })
        .limit(50);
      return (data ?? []).map((r) => ({
        deliveryId: String(r.delivery_id),
        checkId: String(r.check_id),
        dataLane: r.data_lane as "prod" | "preview",
        kind: r.kind as DeliveryEventKind,
        createdAt: String(r.created_at),
        meta: (r.meta as Record<string, unknown>) ?? {},
      }));
    } catch {
      return [];
    }
  }

  return [];
}

export async function emailIdempotencySeen(key: string): Promise<boolean> {
  const mode = professionalAuditShareStoreMode();
  if (mode === "file-mock") {
    const rows = await readMockDeliveries();
    return rows.some(
      (r) =>
        (r.kind === "email_mock" || r.kind === "email_sent") &&
        String(r.meta.idempotencyKey ?? "") === key,
    );
  }
  if (mode === "sql") {
    try {
      const supabase = createAdminServiceClient();
      const { data } = await supabase
        .from("professional_audit_report_delivery")
        .select("delivery_id")
        .eq("meta->>idempotencyKey", key)
        .in("kind", ["email_mock", "email_sent"])
        .limit(1);
      return (data?.length ?? 0) > 0;
    } catch {
      return false;
    }
  }
  return false;
}