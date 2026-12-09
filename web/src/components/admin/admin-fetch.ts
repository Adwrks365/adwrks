import { ADMIN_ACTION_HEADER_NAME } from "@/lib/admin/admin-csrf";

export async function adminMutate(
  path: string,
  body: Record<string, unknown>,
  method: "PATCH" | "POST" = "PATCH",
) {
  return fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      [ADMIN_ACTION_HEADER_NAME]: "1",
    },
    body: JSON.stringify(body),
  });
}