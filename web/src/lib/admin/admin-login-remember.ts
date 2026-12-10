/** Email + “remember me” UX only — never passwords (browser password manager handles those). */

export const ADMIN_LOGIN_REMEMBER_EMAIL_KEY = "adwrks_admin_login_email";
export const ADMIN_LOGIN_REMEMBER_FLAG_KEY = "adwrks_admin_login_remember";

export type AdminLoginRememberPrefs = {
  email: string;
  rememberMe: boolean;
};

type LoginRememberStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function loginRememberStorage(storage?: LoginRememberStorage): LoginRememberStorage | null {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readAdminLoginRememberPrefs(storage?: LoginRememberStorage): AdminLoginRememberPrefs | null {
  try {
    const store = loginRememberStorage(storage);
    if (!store) return null;
    const rememberMe = store.getItem(ADMIN_LOGIN_REMEMBER_FLAG_KEY) === "1";
    const email = store.getItem(ADMIN_LOGIN_REMEMBER_EMAIL_KEY)?.trim() ?? "";
    if (!rememberMe && !email) return null;
    return { email, rememberMe };
  } catch {
    return null;
  }
}

export function persistAdminLoginRememberPrefs(
  opts: { email: string; rememberMe: boolean },
  storage?: LoginRememberStorage,
): void {
  try {
    const store = loginRememberStorage(storage);
    if (!store) return;
    const normalized = opts.email.trim().toLowerCase();
    if (opts.rememberMe && normalized.includes("@")) {
      store.setItem(ADMIN_LOGIN_REMEMBER_EMAIL_KEY, normalized);
      store.setItem(ADMIN_LOGIN_REMEMBER_FLAG_KEY, "1");
    } else {
      store.removeItem(ADMIN_LOGIN_REMEMBER_EMAIL_KEY);
      store.removeItem(ADMIN_LOGIN_REMEMBER_FLAG_KEY);
    }
  } catch {
    /* private mode / blocked storage */
  }
}