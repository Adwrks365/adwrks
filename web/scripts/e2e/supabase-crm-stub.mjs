import { upsertRows } from "./leads-crm-state.mjs";

let upsertBehavior = "ok";
let rpcMode = "allow";

export function setUpsertBehavior(mode) {
  upsertBehavior = mode;
}

export function setRpcMode(mode) {
  rpcMode = mode;
}

export function createAdminServiceClient() {
  return {
    from(table) {
      if (table !== "agency_leads") throw new Error(`unexpected table ${table}`);
      return {
        upsert: async (row, opts) => {
          upsertRows.push({ row, opts });
          if (upsertBehavior === "error") {
            return { error: { code: "23505", message: "db_fail_simulated" } };
          }
          if (upsertBehavior === "slow") {
            await new Promise((r) => setTimeout(r, 13_000));
          }
          return { error: null };
        },
      };
    },
    auth: {
      admin: {
        listUsers: async () => ({ data: { users: [] }, error: null }),
      },
    },
    rpc: async (name) => {
      if (name === "agency_admin_login_check") {
        if (rpcMode === "unavailable") {
          return { data: null, error: { code: "42P01", message: "agency_admin_login" } };
        }
        if (rpcMode === "lock") {
          return { data: { allowed: false, retry_after_seconds: 120 }, error: null };
        }
        return { data: { allowed: true }, error: null };
      }
      if (name === "agency_admin_login_bump" || name === "agency_admin_login_clear") {
        return { data: null, error: null };
      }
      return { data: null, error: { code: "PGRST202", message: "unknown" } };
    },
  };
}

export function adminAuthConfigured() {
  return true;
}

export async function createAdminServerClient() {
  return {
    auth: {
      resetPasswordForEmail: async () => ({ error: null }),
      signInWithPassword: async () => ({ data: { user: null }, error: { message: "invalid" } }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null }),
        }),
      }),
    }),
  };
}