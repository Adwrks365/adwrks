import { ADMIN_ACTION_HEADER_NAME } from "@/lib/admin/admin-csrf";
import { adminSaveErrorMessage } from "@/lib/admin/admin-save-messages";

export type AdminMutateResult =
  | { ok: true }
  | { ok: false; status: number; code?: string; message: string };

export async function adminMutate(
  path: string,
  body: Record<string, unknown>,
  method: "PATCH" | "POST" = "PATCH",
): Promise<AdminMutateResult> {
  try {
    const res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        [ADMIN_ACTION_HEADER_NAME]: "1",
      },
      body: JSON.stringify(body),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string };
    if (res.ok && json.ok) return { ok: true };
    return {
      ok: false,
      status: res.status,
      code: json.code,
      message: adminSaveErrorMessage(res.status, json.code),
    };
  } catch {
    return { ok: false, status: 0, code: "network", message: adminSaveErrorMessage(0, "network") };
  }
}

export async function adminGet<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; status: number }> {
  try {
    const res = await fetch(path, { credentials: "same-origin" });
    const json = (await res.json()) as { ok?: boolean } & T;
    if (!res.ok || !json.ok) return { ok: false, status: res.status };
    return { ok: true, data: json };
  } catch {
    return { ok: false, status: 0 };
  }
}